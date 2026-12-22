import { cn } from '@/utils/cn';

interface SupportScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
}

export function SupportScoreRing({
  score,
  size = 86,
  strokeWidth = 8,
  label = 'Support Score',
  className,
}: SupportScoreRingProps) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(score) ? score : 0));
  const percent = Math.round(clamped * 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - clamped * circumference;

  const strokeColor =
    percent >= 80
      ? '#15803D'
      : percent >= 50
        ? '#16A34A'
        : '#DC2626';

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${percent}% ${label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
        <span className="text-lg font-bold tabular-nums text-foreground">
          {percent}%
        </span>
        <span className="text-[10px] font-medium text-muted-foreground">
          {label.replace(' ', '\u00A0').length > 13 ? 'Score' : label}
        </span>
      </div>
    </div>
  );
}
