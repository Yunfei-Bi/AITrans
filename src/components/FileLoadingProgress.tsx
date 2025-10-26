import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Loader2 } from 'lucide-react';

interface FileLoadingProgressProps {
  fileName: string;
  current: number;
  total: number;
  message: string;
}

export default function FileLoadingProgress({
  fileName,
  current,
  total,
  message,
}: FileLoadingProgressProps) {
  const progress = total > 0 ? (current / total) * 100 : 0;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="pt-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{fileName}</h3>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        </div>

        <Progress value={progress} className="h-2" />

        <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
          <span>
            {current} / {total}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
      </CardContent>
    </Card>
  );
}
