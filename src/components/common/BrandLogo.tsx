import { ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

interface BrandLogoProps {
  collapsed?: boolean;
  showSubtitle?: boolean;
  className?: string;
}

export function BrandLogo({
  collapsed = false,
  showSubtitle = false,
  className,
}: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
        <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            GroundCheck AI
          </span>
          {showSubtitle && (
            <span className="text-[11px] font-medium text-muted-foreground">
              AI Answer Verification
            </span>
          )}
        </div>
      )}
    </div>
  );
}
