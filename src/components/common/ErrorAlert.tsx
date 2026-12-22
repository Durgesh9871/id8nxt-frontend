import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

interface ErrorAlertProps {
  title?: string;
  message: string;
  statusCode?: number | null;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorAlert({
  title = 'Something went wrong',
  message,
  statusCode,
  onRetry,
  retryLabel = 'Retry',
  className,
}: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/75 p-4 text-sm text-red-900 sm:flex-row sm:items-start sm:justify-between',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
          aria-hidden="true"
        />
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-red-900">{title}</p>
            {statusCode !== undefined && statusCode !== null && (
              <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-red-800">
                HTTP {statusCode}
              </span>
            )}
          </div>
          <p className="leading-relaxed text-red-800">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="shrink-0 gap-1.5 border-red-200 bg-white text-red-800 hover:bg-red-50"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
