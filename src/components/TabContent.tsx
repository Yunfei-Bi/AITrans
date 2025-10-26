import PDFViewer from './PDFViewer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TabItem } from '@/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { useEffect, useState } from 'react';

interface TabContentProps {
  tab: TabItem;
}

export default function TabContent({ tab }: TabContentProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // 处理图片文件
  useEffect(() => {
    if (tab.format === 'image' && tab.content instanceof File) {
      const url = URL.createObjectURL(tab.content);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [tab.content, tab.format]);

  // PDF文件显示
  if (tab.format === 'pdf' && tab.content instanceof File) {
    return (
      <div className="h-full w-full">
        <PDFViewer file={tab.content} />
      </div>
    );
  }

  // 图片文件显示
  if (tab.format === 'image' && imageUrl) {
    return (
      <ScrollArea className="h-full w-full">
        <div className="p-6 flex items-center justify-center min-h-full">
          <img
            src={imageUrl}
            alt={tab.title}
            className="max-w-full h-auto rounded-lg shadow-lg"
          />
        </div>
      </ScrollArea>
    );
  }

  // 翻译结果显示
  if (tab.type === 'translation' && typeof tab.content === 'string') {
    return (
      <ScrollArea className="h-full w-full">
        <div className="p-6 max-w-4xl mx-auto">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <div className="whitespace-pre-wrap text-sm leading-relaxed">
              {tab.content}
            </div>
          </div>
        </div>
      </ScrollArea>
    );
  }

  // Markdown文件显示
  if (tab.format === 'md' && typeof tab.content === 'string') {
    return (
      <ScrollArea className="h-full w-full">
        <div className="p-6 max-w-4xl mx-auto">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
              {tab.content}
            </ReactMarkdown>
          </div>
        </div>
      </ScrollArea>
    );
  }

  // 文本文件显示（TXT、DOC、DOCX）
  if (
    (tab.format === 'txt' || tab.format === 'doc' || tab.format === 'docx') &&
    typeof tab.content === 'string'
  ) {
    return (
      <ScrollArea className="h-full w-full">
        <div className="p-6 max-w-4xl mx-auto">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <div className="whitespace-pre-wrap text-sm leading-relaxed font-mono">
              {tab.content}
            </div>
          </div>
        </div>
      </ScrollArea>
    );
  }

  return (
    <div className="h-full w-full flex items-center justify-center text-muted-foreground">
      <div className="text-center space-y-2">
        <p className="text-sm">暂无内容</p>
        <p className="text-xs">请打开文件或开始翻译</p>
      </div>
    </div>
  );
}
