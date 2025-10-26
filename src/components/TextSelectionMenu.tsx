import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

interface TextSelectionMenuProps {
  onAddToChat: (text: string) => void;
}

export default function TextSelectionMenu({ onAddToChat }: TextSelectionMenuProps) {
  const [selectedText, setSelectedText] = useState('');
  const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();

      if (text && text.length > 0) {
        const range = selection?.getRangeAt(0);
        const rect = range?.getBoundingClientRect();

        if (rect) {
          setSelectedText(text);
          setMenuPosition({
            x: rect.left + rect.width / 2,
            y: rect.top - 10,
          });
        }
      } else {
        setMenuPosition(null);
        setSelectedText('');
      }
    };

    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('touchend', handleSelection);

    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('touchend', handleSelection);
    };
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedText);
    toast.success('已复制到剪贴板');
    setMenuPosition(null);
  };

  const handleAddToChat = () => {
    onAddToChat(selectedText);
    toast.success('已添加到对话框');
    setMenuPosition(null);
  };

  if (!menuPosition || !selectedText) {
    return null;
  }

  return (
    <div
      className="fixed z-50 flex gap-1 bg-background border rounded-lg shadow-lg p-1"
      style={{
        left: `${menuPosition.x}px`,
        top: `${menuPosition.y}px`,
        transform: 'translate(-50%, -100%)',
      }}
    >
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-xs"
        onClick={handleCopy}
      >
        <Copy className="h-3 w-3 mr-1" />
        复制
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-xs"
        onClick={handleAddToChat}
        title="快捷键: Ctrl+L"
      >
        <MessageSquare className="h-3 w-3 mr-1" />
        添加到对话框 (Ctrl+L)
      </Button>
    </div>
  );
}
