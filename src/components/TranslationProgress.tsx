import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

interface TranslationProgressProps {
  progress: number;
  message: string;
}

export default function TranslationProgress({ progress, message }: TranslationProgressProps) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-card border rounded-lg shadow-lg p-6 w-full max-w-md">
        <div className="flex items-center gap-3 mb-4">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <h3 className="text-lg font-semibold">正在翻译</h3>
        </div>
        
        <div className="space-y-3">
          <Progress value={progress} className="h-2" />
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{message}</span>
            <span className="font-medium">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
