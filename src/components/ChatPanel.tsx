import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Send, Copy, Sparkles, X, StopCircle, Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import { sendChatStream } from '@/services/chat';
import { translateText } from '@/services/api';
import type { ChatMessage } from '@/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import LatexRenderer from '@/components/LatexRenderer';
import FloatingTranslation from '@/components/FloatingTranslation';

interface ChatPanelProps {
  selectedText?: string;
  pdfContext?: string;
  onTextUsed?: () => void;
  targetLanguage?: string;
}

export default function ChatPanel({ selectedText, pdfContext = '', onTextUsed, targetLanguage = 'zh' }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [translationResult, setTranslationResult] = useState<{ original: string; translated: string } | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [editableText, setEditableText] = useState('');
  const [showFloatingTranslation, setShowFloatingTranslation] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 当有选中文本时，添加到输入框
  useEffect(() => {
    if (selectedText) {
      setInput(prevInput => {
        // 只显示选中的内容，不添加额外提示词
        if (!prevInput || prevInput !== selectedText) {
          return selectedText;
        }
        return prevInput;
      });
      // 通知父组件文本已使用
      onTextUsed?.();
    }
  }, [selectedText, onTextUsed]);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, assistantMessage]);

    abortControllerRef.current = new AbortController();

    const contextMessages: ChatMessage[] = [];
    
    if (pdfContext) {
      contextMessages.push({
        id: 'context',
        role: 'system',
        content: `你是一个专业的学术论文翻译助手。以下是当前PDF文档的部分内容供参考：\n\n${pdfContext}`,
        timestamp: Date.now()
      });
    }

    try {
      await sendChatStream({
        messages: [...contextMessages, ...messages.slice(-5), userMessage],
        onUpdate: (content: string) => {
          setMessages(prev =>
            prev.map(msg =>
              msg.id === assistantMessage.id
                ? { ...msg, content }
                : msg
            )
          );
        },
        onComplete: () => {
          setIsLoading(false);
          abortControllerRef.current = null;
        },
        onError: (error: Error) => {
          console.error('聊天错误:', error);
          toast.error(error.message || '发送消息失败，请重试');
          setMessages(prev => prev.filter(msg => msg.id !== assistantMessage.id));
          setIsLoading(false);
          abortControllerRef.current = null;
        },
        signal: abortControllerRef.current.signal
      });
    } catch (error) {
      console.error('发送消息错误:', error);
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
      toast.info('已停止生成');
    }
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success('已复制到剪贴板');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isLoading) {
        handleStop();
      } else {
        handleSend();
      }
    }
  };

  const clearChat = () => {
    setMessages([]);
    toast.success('对话已清空');
  };

  // 处理划词翻译
  useEffect(() => {
    const handleSelection = async () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      
      if (text && text.length > 0 && text.length < 500) {
        // 检查是否包含数学公式（简单判断）
        if (text.includes('\\') || text.includes('$')) {
          return; // 跳过公式
        }
        
        setEditableText(text);
        setIsTranslating(true);
        try {
          const result = await translateText({ text, from: 'auto', to: targetLanguage });
          setTranslationResult({
            original: text,
            translated: result.translatedText
          });
        } catch (error) {
          console.error('翻译失败:', error);
        } finally {
          setIsTranslating(false);
        }
      }
    };

    // 延迟处理选择，避免频繁调用
    let timeoutId: NodeJS.Timeout;
    const handleSelectionChange = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleSelection, 500);
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      clearTimeout(timeoutId);
    };
  }, [targetLanguage]);

  // 手动翻译可编辑文本
  const handleManualTranslate = async () => {
    if (!editableText.trim()) {
      toast.error('请输入要翻译的文本');
      return;
    }

    setIsTranslating(true);
    try {
      const result = await translateText({ text: editableText, from: 'auto', to: targetLanguage });
      setTranslationResult({
        original: editableText,
        translated: result.translatedText
      });
      toast.success('翻译完成');
    } catch (error) {
      console.error('翻译失败:', error);
      toast.error('翻译失败，请重试');
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="h-full border-l bg-background flex flex-col">
      <div className="h-12 px-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-purple-600" />
          <h2 className="text-sm font-semibold">智能助手</h2>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={clearChat}>
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      <Tabs defaultValue="chat" className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-2">
          <TabsTrigger value="chat">问答</TabsTrigger>
          <TabsTrigger value="translation">划词翻译</TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="flex-1 flex flex-col mt-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground py-12">
                  <Sparkles className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p className="text-sm">选中文本或输入问题</p>
                  <p className="text-xs mt-2">我可以帮你理解PDF内容</p>
                </div>
              ) : (
                <>
                  {messages.map(message => (
                    <Card
                      key={message.id}
                      className={`p-3 ${
                        message.role === 'user'
                          ? 'bg-blue-50 dark:bg-blue-950/50 ml-8'
                          : 'bg-muted/50 mr-8'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-semibold text-muted-foreground">
                          {message.role === 'user' ? '你' : 'AI助手'}
                        </span>
                        {message.role === 'assistant' && typeof message.content === 'string' && message.content && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopy(message.content as string)}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        {message.role === 'assistant' ? (
                          <LatexRenderer content={typeof message.content === 'string' ? message.content : ''} />
                        ) : (
                          <p className="whitespace-pre-wrap">{typeof message.content === 'string' ? message.content : ''}</p>
                        )}
                      </div>
                    </Card>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              )}
              {isLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                  <span>AI正在思考...</span>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className={`p-4 border-t transition-all ${isExpanded ? 'flex-1' : ''}`}>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="输入问题或选中文本提问..."
                  className={`resize-none ${isExpanded ? 'min-h-[300px]' : 'min-h-[80px]'}`}
                  disabled={isLoading}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="h-9 w-9"
                >
                  {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
                <Button
                  onClick={isLoading ? handleStop : handleSend}
                  disabled={!isLoading && !input.trim()}
                  className="h-9 w-9"
                  variant={isLoading ? 'destructive' : 'default'}
                >
                  {isLoading ? <StopCircle className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              按 Enter {isLoading ? '停止' : '发送'}，Shift + Enter 换行
            </p>
          </div>
        </TabsContent>

        <TabsContent value="translation" className="flex-1 p-4 mt-0 overflow-y-auto">
          {isTranslating ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                <span>翻译中...</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Card className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-sm font-semibold text-muted-foreground">原文（可编辑）</h3>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(editableText)}
                      className="h-6 w-6 p-0"
                      disabled={!editableText}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleManualTranslate}
                      className="h-6 px-2 text-xs"
                      disabled={!editableText.trim() || isTranslating}
                    >
                      翻译
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={editableText}
                  onChange={(e) => setEditableText(e.target.value)}
                  placeholder="在PDF中选中文本，或在此处输入要翻译的内容..."
                  className="min-h-[120px] text-sm"
                />
              </Card>

              {translationResult && (
                <Card className="p-4 bg-blue-50 dark:bg-blue-950/50">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-sm font-semibold text-muted-foreground">翻译结果</h3>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowFloatingTranslation(true)}
                        className="h-6 w-6 p-0"
                        title="在浮动窗口中打开"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(translationResult.translated)}
                        className="h-6 w-6 p-0"
                        title="复制翻译结果"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <LatexRenderer content={translationResult.translated} className="text-sm" />
                </Card>
              )}

              {!translationResult && !editableText && (
                <div className="text-center text-muted-foreground py-12">
                  <Sparkles className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p className="text-sm">在PDF中选中文本</p>
                  <p className="text-xs mt-2">或在上方输入框中输入内容</p>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* 浮动翻译窗口 */}
      {showFloatingTranslation && translationResult && (
        <FloatingTranslation
          original={translationResult.original}
          translated={translationResult.translated}
          onClose={() => setShowFloatingTranslation(false)}
        />
      )}
    </div>
  );
}
