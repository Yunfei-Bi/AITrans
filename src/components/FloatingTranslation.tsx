import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, GripVertical, Copy } from 'lucide-react';
import { toast } from 'sonner';
import LatexRenderer from '@/components/LatexRenderer';

interface FloatingTranslationProps {
  original: string;
  translated: string;
  onClose: () => void;
}

export default function FloatingTranslation({ original, translated, onClose }: FloatingTranslationProps) {
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.drag-handle')) {
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('已复制到剪贴板');
  };

  return (
    <Card
      ref={cardRef}
      className="fixed z-50 w-96 max-h-[600px] shadow-2xl border-2"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: isDragging ? 'grabbing' : 'default',
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="drag-handle flex items-center justify-between p-3 border-b bg-muted/50 cursor-grab active:cursor-grabbing">
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold">翻译结果</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-6 w-6 p-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-4 overflow-y-auto max-h-[500px]">
        <div className="mb-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase">原文</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCopy(original)}
              className="h-6 w-6 p-0"
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
          <div className="text-sm p-3 bg-muted/30 rounded">
            {original}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase">译文</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCopy(translated)}
              className="h-6 w-6 p-0"
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
          <div className="text-sm p-3 bg-blue-50 dark:bg-blue-950/30 rounded">
            <LatexRenderer content={translated} />
          </div>
        </div>
      </div>
    </Card>
  );
}
