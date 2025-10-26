import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FileText, Languages, Settings, HelpCircle, Download, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { LANGUAGES } from '@/utils/languages';
import { toast } from 'sonner';
import { getFileType } from '@/utils/fileParser';

interface TopMenuBarProps {
  onFileSelect: (file: File) => void;
  sourceLanguage: string;
  targetLanguage: string;
  onSourceLanguageChange: (lang: string) => void;
  onTargetLanguageChange: (lang: string) => void;
  onStartTranslation: () => void;
  onDownloadPDF: () => void;
  isTranslating: boolean;
  hasTranslation: boolean;
  onOpenSettings: () => void;
  isChatPanelVisible?: boolean;
  onToggleChatPanel?: () => void;
}

export default function TopMenuBar({
  onFileSelect,
  sourceLanguage,
  targetLanguage,
  onSourceLanguageChange,
  onTargetLanguageChange,
  onStartTranslation,
  onDownloadPDF,
  isTranslating,
  hasTranslation,
  onOpenSettings,
  isChatPanelVisible = true,
  onToggleChatPanel,
}: TopMenuBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showHelp, setShowHelp] = useState(false);

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (!file) {
      return;
    }
    
    // 验证文件类型
    const fileType = getFileType(file);
    if (!fileType) {
      toast.error('不支持的文件格式。支持：PDF、DOC、DOCX、TXT、MD、图片（JPG、PNG、WEBP）');
      return;
    }
    
    // 验证文件大小（限制为100MB）
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      toast.error('文件大小不能超过100MB');
      return;
    }
    
    // 清空input值，以便可以重复选择同一个文件
    e.target.value = '';
    
    onFileSelect(file);
  };

  return (
    <div className="h-12 border-b bg-background flex items-center px-4 gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png,.webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* 文件菜单 */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2">
            <FileText className="h-4 w-4" />
            文件
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={handleFileClick}>
            打开PDF文件...
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>
            最近打开的文件
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="h-6 w-px bg-border" />

      {/* 源语言选择 */}
      <div className="flex items-center gap-2">
        <Label className="text-xs text-muted-foreground">源语言:</Label>
        <Select value={sourceLanguage} onValueChange={onSourceLanguageChange}>
          <SelectTrigger className="h-8 w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="auto">自动检测</SelectItem>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                {lang.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 目标语言选择 */}
      <div className="flex items-center gap-2">
        <Label className="text-xs text-muted-foreground">目标语言:</Label>
        <Select value={targetLanguage} onValueChange={onTargetLanguageChange}>
          <SelectTrigger className="h-8 w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                {lang.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="h-6 w-px bg-border" />

      {/* 翻译菜单 */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2">
            <Languages className="h-4 w-4" />
            翻译
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={onStartTranslation} disabled={isTranslating}>
            {isTranslating ? '翻译中...' : '开始翻译'}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onDownloadPDF} disabled={!hasTranslation}>
            <Download className="h-4 w-4 mr-2" />
            下载翻译结果
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex-1" />

      {/* 帮助 */}
      <Button
        variant="ghost"
        size="sm"
        className="gap-2"
        onClick={() => setShowHelp(true)}
      >
        <HelpCircle className="h-4 w-4" />
        帮助
      </Button>

      {/* 设置 */}
      <Button
        variant="ghost"
        size="sm"
        className="gap-2"
        onClick={onOpenSettings}
      >
        <Settings className="h-4 w-4" />
        设置
      </Button>

      {/* 切换智能助手 */}
      {onToggleChatPanel && (
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          onClick={onToggleChatPanel}
          title={`${isChatPanelVisible ? '隐藏' : '显示'}智能助手 (Ctrl+L)`}
        >
          {isChatPanelVisible ? (
            <PanelRightClose className="h-4 w-4" />
          ) : (
            <PanelRightOpen className="h-4 w-4" />
          )}
          {isChatPanelVisible ? '隐藏助手' : '显示助手'}
        </Button>
      )}

      {/* 帮助对话框 */}
      <Dialog open={showHelp} onOpenChange={setShowHelp}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>使用帮助</DialogTitle>
            <DialogDescription>
              多语种PDF翻译桌面应用使用指南
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            <div>
              <h3 className="font-semibold mb-2">快速开始</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>点击"文件"菜单，选择"打开PDF文件"</li>
                <li>选择源语言和目标语言</li>
                <li>点击"翻译"菜单，选择"开始翻译"</li>
                <li>翻译完成后，可在新标签页查看结果</li>
                <li>点击"翻译"菜单，选择"下载翻译结果"</li>
              </ol>
            </div>
            <div>
              <h3 className="font-semibold mb-2">标签页操作</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>拖拽标签页可调整位置</li>
                <li>支持左右分屏显示原文和翻译</li>
                <li>选中文本可在两个标签页间同步定位</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">智能问答</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>右侧问答助手可调整宽度</li>
                <li>选中PDF中的文本可快速提问</li>
                <li>支持多轮对话和Markdown格式回复</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">快捷键</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Ctrl/Cmd + O: 打开文件</li>
                <li>Ctrl/Cmd + T: 开始翻译</li>
                <li>Ctrl/Cmd + S: 保存翻译结果</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
