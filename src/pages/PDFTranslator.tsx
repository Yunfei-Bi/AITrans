import { useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable';
import TopMenuBar from '@/components/TopMenuBar';
import TabBar from '@/components/TabBar';
import TabContent from '@/components/TabContent';
import ChatPanel from '@/components/ChatPanel';
import FileDropZone from '@/components/FileDropZone';
import FileLoadingProgress from '@/components/FileLoadingProgress';
import TranslationProgress from '@/components/TranslationProgress';
import APIConfigDialog from '@/components/APIConfigDialog';
import TextSelectionMenu from '@/components/TextSelectionMenu';
import { parseFile, getFileType, getFileFormatName } from '@/utils/fileParser';
import { translateText } from '@/services/api';
import { hasAPIConfig } from '@/utils/apiConfig';
import { TabItem, SyncPosition } from '@/types';

export default function PDFTranslator() {
  const [tabs, setTabs] = useState<TabItem[]>([]);
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState('zh');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationProgress, setTranslationProgress] = useState({
    current: 0,
    message: '准备翻译...',
  });
  const [pdfContext, setPdfContext] = useState('');
  const [syncPosition, setSyncPosition] = useState<SyncPosition | null>(null);
  const [draggedTabId, setDraggedTabId] = useState<string | null>(null);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState({
    current: 0,
    total: 0,
    message: '',
    fileName: '',
  });
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [showAPIConfig, setShowAPIConfig] = useState(false);
  const [selectedTextForChat, setSelectedTextForChat] = useState('');
  const [isChatPanelVisible, setIsChatPanelVisible] = useState(true);

  // 快捷键支持 Ctrl+L
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        
        // 获取当前选中的文本
        const selection = window.getSelection();
        const selectedText = selection?.toString().trim();
        
        if (selectedText) {
          // 有选中文本时，直接添加到对话框
          setSelectedTextForChat(selectedText);
          setIsChatPanelVisible(true);
          toast.success('已添加到对话框');
        } else {
          // 没有选中文本时，切换智能助手显示/隐藏
          setIsChatPanelVisible(prev => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 全局拖拽文件处理
  useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer?.types.includes('Files')) {
        setIsDraggingFile(true);
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.target === document.body) {
        setIsDraggingFile(false);
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDraggingFile(false);

      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length > 0) {
        handleFileSelect(files[0]);
      }
    };

    document.addEventListener('dragenter', handleDragEnter);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);

    return () => {
      document.removeEventListener('dragenter', handleDragEnter);
      document.removeEventListener('dragleave', handleDragLeave);
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
    };
  }, []);
  // 处理文件选择
  const handleFileSelect = useCallback(async (file: File) => {
    try {
      const fileType = getFileType(file);
      if (!fileType) {
        toast.error('不支持的文件格式');
        return;
      }

      setIsLoadingFile(true);
      setLoadingProgress({
        current: 0,
        total: 100,
        message: '正在准备加载文件...',
        fileName: file.name,
      });

      // 解析文件内容
      const fileContent = await parseFile(file, (progress) => {
        setLoadingProgress({
          current: progress.current,
          total: progress.total,
          message: progress.message,
          fileName: file.name,
        });
      });

      // 设置文档上下文用于AI问答
      setPdfContext(fileContent.text);

      // 创建新的文档标签页
      const newTab: TabItem = {
        id: `doc-${Date.now()}`,
        title: file.name,
        type: 'document',
        format: fileType as any,
        content: fileType === 'pdf' || fileType === 'image' ? file : fileContent.text,
        isActive: true,
        canClose: true,
      };

      // 将其他标签页设为非激活状态
      setTabs((prevTabs) => [
        ...prevTabs.map((tab) => ({ ...tab, isActive: false })),
        newTab,
      ]);

      toast.success(`${getFileFormatName(fileType)}加载成功`);
    } catch (error) {
      console.error('加载文件失败:', error);
      toast.error(error instanceof Error ? error.message : '加载文件失败，请重试');
    } finally {
      setIsLoadingFile(false);
    }
  }, []);

  // 文本分段函数
  const splitTextIntoChunks = (text: string, maxLength: number): string[] => {
    const chunks: string[] = [];
    let currentChunk = '';

    const sentences = text.split(/([。！？.!?])/);
    
    for (let i = 0; i < sentences.length; i += 2) {
      const sentence = sentences[i] + (sentences[i + 1] || '');
      
      if ((currentChunk + sentence).length > maxLength) {
        if (currentChunk) {
          chunks.push(currentChunk);
          currentChunk = sentence;
        } else {
          chunks.push(sentence);
        }
      } else {
        currentChunk += sentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk);
    }

    return chunks;
  };

  // 开始翻译
  const handleStartTranslation = useCallback(async () => {
    if (!pdfContext) {
      toast.error('请先上传文档');
      return;
    }

    if (targetLanguage === 'auto') {
      toast.error('请选择目标语言');
      return;
    }

    // 检查API配置
    if (!hasAPIConfig()) {
      toast.error('请先在设置中配置API密钥');
      setShowAPIConfig(true);
      return;
    }

    setIsTranslating(true);
    setTranslationProgress({ current: 0, message: '准备翻译...' });

    try {
      // 将文本分段翻译
      const paragraphs = pdfContext.split('\n\n').filter((p) => p.trim());
      const translatedParagraphs: string[] = [];
      const totalParagraphs = paragraphs.length;

      for (let i = 0; i < paragraphs.length; i++) {
        const paragraph = paragraphs[i];
        
        if (paragraph.trim()) {
          try {
            // 更新进度
            const progress = Math.round(((i + 1) / totalParagraphs) * 100);
            setTranslationProgress({
              current: progress,
              message: `正在翻译第 ${i + 1}/${totalParagraphs} 段...`,
            });

            // 如果段落太长，分块翻译
            const chunks = splitTextIntoChunks(paragraph, 3000);
            let paragraphTranslation = '';

            for (const chunk of chunks) {
              const response = await translateText({
                text: chunk,
                from: sourceLanguage,
                to: targetLanguage,
              });

              paragraphTranslation += response.translatedText + ' ';
            }

            translatedParagraphs.push(paragraphTranslation.trim());
          } catch (error) {
            console.error('翻译段落失败:', error);
            // 如果翻译失败，保留原文
            translatedParagraphs.push(paragraph);
          }
        } else {
          translatedParagraphs.push('');
        }
      }

      const translatedText = translatedParagraphs.join('\n\n');

      // 创建翻译结果标签页
      const docTab = tabs.find((tab) => tab.type === 'document');
      const translationTab: TabItem = {
        id: `translation-${Date.now()}`,
        title: `${docTab?.title || '文档'} (翻译)`,
        type: 'translation',
        content: translatedText,
        isActive: true,
        canClose: true,
      };

      // 添加翻译标签页并激活
      setTabs((prevTabs) => [
        ...prevTabs.map((tab) => ({ ...tab, isActive: false })),
        translationTab,
      ]);

      toast.success('翻译完成！');
    } catch (error) {
      console.error('翻译失败:', error);
      toast.error(error instanceof Error ? error.message : '翻译失败，请重试');
    } finally {
      setIsTranslating(false);
      setTranslationProgress({ current: 0, message: '' });
    }
  }, [pdfContext, sourceLanguage, targetLanguage, tabs]);

  // 下载翻译结果
  const handleDownloadPDF = useCallback(() => {
    const translationTab = tabs.find((tab) => tab.type === 'translation');
    if (!translationTab || typeof translationTab.content !== 'string') {
      toast.error('没有可下载的翻译结果');
      return;
    }

    try {
      // 生成Markdown格式的内容
      const markdownContent = `# ${translationTab.title}

## 翻译结果

${translationTab.content}

---

*翻译时间: ${new Date().toLocaleString('zh-CN')}*
*翻译工具: PDF文献翻译工具*
`;

      const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `translated_${translationTab.title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}.md`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      
      // 延迟清理，确保下载开始
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);

      toast.success('翻译结果已下载为Markdown格式');
    } catch (error) {
      console.error('下载失败:', error);
      toast.error('下载失败，请重试');
    }
  }, [tabs]);

  // 标签页点击
  const handleTabClick = useCallback((tabId: string) => {
    setTabs((prevTabs) =>
      prevTabs.map((tab) => ({
        ...tab,
        isActive: tab.id === tabId,
      }))
    );
  }, []);

  // 关闭标签页
  const handleTabClose = useCallback((tabId: string) => {
    setTabs((prevTabs) => {
      const newTabs = prevTabs.filter((tab) => tab.id !== tabId);
      // 如果关闭的是激活标签页，激活最后一个标签页
      if (prevTabs.find((tab) => tab.id === tabId)?.isActive && newTabs.length > 0) {
        newTabs[newTabs.length - 1].isActive = true;
      }
      return newTabs;
    });
  }, []);

  // 标签页拖拽
  const handleTabDragStart = useCallback((tabId: string) => {
    setDraggedTabId(tabId);
  }, []);

  const handleTabDragOver = useCallback((e: React.DragEvent, _tabId: string) => {
    e.preventDefault();
  }, []);

  const handleTabDrop = useCallback(
    (targetTabId: string) => {
      if (!draggedTabId || draggedTabId === targetTabId) return;

      setTabs((prevTabs) => {
        const newTabs = [...prevTabs];
        const draggedIndex = newTabs.findIndex((tab) => tab.id === draggedTabId);
        const targetIndex = newTabs.findIndex((tab) => tab.id === targetTabId);

        if (draggedIndex !== -1 && targetIndex !== -1) {
          const [draggedTab] = newTabs.splice(draggedIndex, 1);
          newTabs.splice(targetIndex, 0, draggedTab);
        }

        return newTabs;
      });

      setDraggedTabId(null);
    },
    [draggedTabId]
  );

  // 添加文本到对话框
  const handleAddTextToChat = useCallback((text: string) => {
    setSelectedTextForChat(text);
  }, []);

  // 获取当前激活的标签页
  const activeTab = tabs.find((tab) => tab.isActive);
  const hasTranslation = tabs.some((tab) => tab.type === 'translation');

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* 顶部菜单栏 */}
      <TopMenuBar
        onFileSelect={handleFileSelect}
        sourceLanguage={sourceLanguage}
        targetLanguage={targetLanguage}
        onSourceLanguageChange={setSourceLanguage}
        onTargetLanguageChange={setTargetLanguage}
        onStartTranslation={handleStartTranslation}
        onDownloadPDF={handleDownloadPDF}
        isTranslating={isTranslating}
        hasTranslation={hasTranslation}
        onOpenSettings={() => setShowAPIConfig(true)}
        isChatPanelVisible={isChatPanelVisible}
        onToggleChatPanel={() => setIsChatPanelVisible(prev => !prev)}
      />

      {/* 标签页栏 */}
      {tabs.length > 0 && (
        <TabBar
          tabs={tabs}
          onTabClick={handleTabClick}
          onTabClose={handleTabClose}
          onTabDragStart={handleTabDragStart}
          onTabDragOver={handleTabDragOver}
          onTabDrop={handleTabDrop}
        />
      )}

      {/* 主工作区域 */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* 左侧内容区域 */}
          <ResizablePanel defaultSize={75} minSize={30}>
            <div className="h-full w-full">
              {isLoadingFile ? (
                <div className="h-full w-full flex items-center justify-center p-8">
                  <FileLoadingProgress
                    fileName={loadingProgress.fileName}
                    current={loadingProgress.current}
                    total={loadingProgress.total}
                    message={loadingProgress.message}
                  />
                </div>
              ) : activeTab ? (
                <TabContent tab={activeTab} />
              ) : (
                <div className="h-full w-full flex items-center justify-center p-8">
                  <div className="w-full max-w-2xl space-y-8">
                    <div className="text-center space-y-4">
                      <div className="text-6xl">📄</div>
                      <h2 className="text-2xl font-semibold">
                        多语种文档翻译应用
                      </h2>
                      <p className="text-muted-foreground">
                        拖拽文件到下方区域或点击"文件"菜单上传文档
                      </p>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>✨ 支持200+语言互译</p>
                        <p>📁 支持PDF、Word、文本、Markdown、图片等多种格式</p>
                        <p>🤖 智能AI问答助手</p>
                        <p>📑 标签页管理和同步定位</p>
                      </div>
                    </div>
                    
                    <FileDropZone onFileSelect={handleFileSelect} />
                  </div>
                </div>
              )}
            </div>
          </ResizablePanel>

          {/* 可调整大小的分隔条 */}
          {isChatPanelVisible && <ResizableHandle withHandle />}

          {/* 右侧智能问答助手 */}
          {isChatPanelVisible && (
            <ResizablePanel defaultSize={25} minSize={20} maxSize={50}>
              <ChatPanel 
                pdfContext={pdfContext} 
                selectedText={selectedTextForChat}
                onTextUsed={() => setSelectedTextForChat('')}
                targetLanguage={targetLanguage}
              />
            </ResizablePanel>
          )}
        </ResizablePanelGroup>
      </div>

      {/* 划词菜单 */}
      <TextSelectionMenu onAddToChat={handleAddTextToChat} />

      {/* 全局拖拽覆盖层 */}
      {isDraggingFile && (
        <div className="fixed inset-0 bg-primary/10 backdrop-blur-sm z-50 flex items-center justify-center pointer-events-none">
          <div className="bg-background border-2 border-dashed border-primary rounded-lg p-12 shadow-2xl">
            <div className="text-center space-y-4">
              <div className="text-6xl">📁</div>
              <h3 className="text-2xl font-semibold">释放文件以上传</h3>
              <p className="text-muted-foreground">
                支持 PDF、Word、文本、Markdown、图片等格式
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 翻译进度提示 */}
      {isTranslating && (
        <TranslationProgress
          progress={translationProgress.current}
          message={translationProgress.message}
        />
      )}

      {/* API配置对话框 */}
      <APIConfigDialog
        open={showAPIConfig}
        onOpenChange={setShowAPIConfig}
      />
    </div>
  );
}
