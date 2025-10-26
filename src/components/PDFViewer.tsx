import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

interface PDFViewerProps {
  file: File;
}

export default function PDFViewer({ file }: PDFViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  // 加载PDF文档
  useEffect(() => {
    const loadPDF = async () => {
      if (!file) return;

      setIsLoading(true);
      setError(null);
      
      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        pdfDocRef.current = pdf;
        setTotalPages(pdf.numPages);
        setIsLoading(false);
      } catch (err) {
        console.error('PDF加载错误:', err);
        setError('PDF加载失败，请重试');
        setIsLoading(false);
      }
    };

    loadPDF();
  }, [file]);

  // 渲染当前页（包含文本层）
  useEffect(() => {
    const renderPage = async () => {
      if (!pdfDocRef.current || !canvasRef.current || !textLayerRef.current) return;

      try {
        const page = await pdfDocRef.current.getPage(currentPage);
        const viewport = page.getViewport({ scale: 1.5 });
        
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        const textLayer = textLayerRef.current;
        
        if (!context) return;

        // 设置canvas尺寸
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        // 清空文本层
        textLayer.innerHTML = '';
        textLayer.style.width = `${viewport.width}px`;
        textLayer.style.height = `${viewport.height}px`;

        // 渲染PDF页面
        const renderTask = page.render({
          canvasContext: context,
          viewport: viewport,
        } as any);
        
        await renderTask.promise;

        // 使用PDF.js标准文本层API
        const textContent = await page.getTextContent();
        
        // 清空文本层
        textLayer.innerHTML = '';
        
        // 手动创建文本层元素，确保正确的定位
        textContent.items.forEach((item: any) => {
          if (!item.str) return; // 跳过空字符串
          
          const textDiv = document.createElement('span');
          textDiv.textContent = item.str;
          
          // 应用变换矩阵进行精确定位
          const tx = item.transform;
          const style = textDiv.style;
          
          // 计算字体大小
          const fontSize = Math.sqrt(tx[0] * tx[0] + tx[1] * tx[1]);
          
          // 设置样式
          style.position = 'absolute';
          style.left = `${tx[4]}px`;
          style.top = `${tx[5] - fontSize}px`; // 调整top位置，减去字体大小
          style.fontSize = `${fontSize}px`;
          style.fontFamily = item.fontName || 'sans-serif';
          
          // 计算水平缩放
          const scaleX = tx[0] / fontSize;
          if (Math.abs(scaleX - 1) > 0.01) {
            style.transform = `scaleX(${scaleX})`;
            style.transformOrigin = '0% 0%';
          }
          
          style.whiteSpace = 'pre';
          style.color = 'transparent';
          style.cursor = 'text';
          style.userSelect = 'text';
          
          textLayer.appendChild(textDiv);
        });
      } catch (err) {
        console.error('页面渲染错误:', err);
      }
    };

    if (!isLoading && pdfDocRef.current) {
      renderPage();
    }
  }, [currentPage, isLoading]);

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-destructive">
          <p>{error}</p>
          <p className="text-sm text-muted-foreground mt-2">请尝试重新上传文件</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto flex items-center justify-center bg-muted/30 p-4"
      >
        {isLoading ? (
          <div className="text-center text-muted-foreground">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-lg font-medium">正在加载PDF...</p>
            <p className="text-sm mt-2">请稍候</p>
          </div>
        ) : (
          <div className="relative">
            <canvas 
              ref={canvasRef} 
              className="max-w-full h-auto shadow-lg bg-white"
            />
            <div 
              ref={textLayerRef}
              className="textLayer absolute top-0 left-0 overflow-hidden"
              style={{ 
                pointerEvents: 'auto',
                userSelect: 'text',
                cursor: 'text',
                zIndex: 10
              }}
            />
          </div>
        )}
      </div>
      
      {!isLoading && totalPages > 0 && (
        <div className="flex items-center justify-center gap-4 py-3 px-4 border-t bg-background">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousPage}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            上一页
          </Button>
          
          <span className="text-sm font-medium min-w-[120px] text-center">
            第 {currentPage} / {totalPages} 页
          </span>
          
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextPage}
            disabled={currentPage === totalPages}
          >
            下一页
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
