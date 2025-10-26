import { X, FileText, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { TabItem } from '@/types';

interface TabBarProps {
  tabs: TabItem[];
  onTabClick: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onTabDragStart: (tabId: string) => void;
  onTabDragOver: (e: React.DragEvent, tabId: string) => void;
  onTabDrop: (tabId: string) => void;
}

export default function TabBar({
  tabs,
  onTabClick,
  onTabClose,
  onTabDragStart,
  onTabDragOver,
  onTabDrop,
}: TabBarProps) {
  return (
    <div className="h-10 border-b bg-muted/30 flex items-center overflow-x-auto">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          draggable
          onDragStart={() => onTabDragStart(tab.id)}
          onDragOver={(e) => onTabDragOver(e, tab.id)}
          onDrop={() => onTabDrop(tab.id)}
          className={cn(
            'group flex items-center gap-2 px-3 h-full border-r cursor-pointer select-none transition-colors',
            tab.isActive
              ? 'bg-background text-foreground'
              : 'bg-transparent text-muted-foreground hover:bg-muted/50'
          )}
          onClick={() => onTabClick(tab.id)}
        >
          {tab.type === 'document' ? (
            <FileText className="h-3.5 w-3.5" />
          ) : (
            <Languages className="h-3.5 w-3.5" />
          )}
          <span className="text-sm max-w-32 truncate">{tab.title}</span>
          {tab.canClose && (
            <Button
              variant="ghost"
              size="icon"
              className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 hover:bg-muted-foreground/20"
              onClick={(e) => {
                e.stopPropagation();
                onTabClose(tab.id);
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
