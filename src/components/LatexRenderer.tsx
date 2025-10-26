import { useMemo } from 'react';
import 'katex/dist/katex.min.css';
import katex from 'katex';

interface LatexRendererProps {
  content: string;
  className?: string;
}

export default function LatexRenderer({ content, className = '' }: LatexRendererProps) {
  const renderedContent = useMemo(() => {
    if (!content) return '';

    try {
      // 处理块级公式 $$...$$
      let processed = content.replace(/\$\$([\s\S]+?)\$\$/g, (match, formula) => {
        try {
          const html = katex.renderToString(formula.trim(), {
            displayMode: true,
            throwOnError: false,
            strict: false,
          });
          return `<div class="katex-block my-4">${html}</div>`;
        } catch (e) {
          console.error('LaTeX渲染错误:', e);
          return match;
        }
      });

      // 处理行内公式 $...$
      processed = processed.replace(/\$([^\$\n]+?)\$/g, (match, formula) => {
        try {
          const html = katex.renderToString(formula.trim(), {
            displayMode: false,
            throwOnError: false,
            strict: false,
          });
          return `<span class="katex-inline">${html}</span>`;
        } catch (e) {
          console.error('LaTeX渲染错误:', e);
          return match;
        }
      });

      // 处理Markdown格式
      // 标题
      processed = processed.replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>');
      processed = processed.replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold mt-6 mb-3">$1</h2>');
      processed = processed.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-8 mb-4">$1</h1>');

      // 粗体和斜体
      processed = processed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      processed = processed.replace(/\*(.+?)\*/g, '<em>$1</em>');

      // 代码块
      processed = processed.replace(/```([\s\S]*?)```/g, '<pre class="bg-muted p-3 rounded my-2 overflow-x-auto"><code>$1</code></pre>');
      processed = processed.replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm">$1</code>');

      // 链接
      processed = processed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary hover:underline">$1</a>');

      // 段落（保留换行）
      processed = processed.replace(/\n\n/g, '</p><p class="mb-2">');
      processed = `<p class="mb-2">${processed}</p>`;

      return processed;
    } catch (error) {
      console.error('内容渲染错误:', error);
      return content;
    }
  }, [content]);

  return (
    <div
      className={`prose prose-sm max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedContent }}
    />
  );
}
