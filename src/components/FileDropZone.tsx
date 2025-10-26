import { useCallback, useState, useRef } from 'react';
import { Upload, FileText, Image, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileDropZoneProps {
  onFileSelect: (file: File) => void;
  className?: string;
}

export default function FileDropZone({ onFileSelect, className }: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect]
  );

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect]
  );

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png,.webp"
        onChange={handleFileChange}
        className="hidden"
      />
      <div
        className={cn(
          'flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg transition-all cursor-pointer',
          isDragging
            ? 'border-primary bg-primary/5 scale-105'
            : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50',
          className
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <Upload className="w-8 h-8 text-primary" />
        </div>

        <h3 className="text-lg font-semibold mb-2">
          {isDragging ? '释放文件以上传' : '点击或拖拽文件到此处'}
        </h3>

        <p className="text-sm text-muted-foreground text-center mb-4">
          支持点击此区域选择文件，或拖拽文件到此处
        </p>

        <div className="flex flex-wrap gap-4 justify-center">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <FileText className="w-4 h-4" />
            <span>PDF、DOC、DOCX</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <FileCode className="w-4 h-4" />
            <span>TXT、MD</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Image className="w-4 h-4" />
            <span>JPG、PNG、WEBP</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          最大文件大小：100MB
        </p>
      </div>
    </>
  );
}
