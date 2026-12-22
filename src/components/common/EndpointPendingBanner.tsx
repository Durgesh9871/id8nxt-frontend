import { Info } from 'lucide-react';
import { cn } from '@/utils/cn';

interface EndpointPendingBannerProps {
  title?: string;
  endpoint: string;
  description: string;
  className?: string;
}

export function EndpointPendingBanner({
  title = 'API not connected yet',
  endpoint,
  description,
  className,
}: EndpointPendingBannerProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 text-sm text-amber-950',
        className,
      )}
    >
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
        aria-hidden="true"
      />
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{title}</span>
          <code className="rounded border border-amber-200 bg-white/80 px-1.5 py-0.5 font-mono text-[11px] text-amber-900">
            {endpoint}
          </code>
        </div>
        <p className="text-[13px] leading-relaxed text-amber-900/90">
          {description}
        </p>
      </div>
    </div>
  );
}
