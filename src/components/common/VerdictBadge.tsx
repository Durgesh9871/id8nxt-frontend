import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Ban,
  HelpCircle,
  MinusCircle,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import type { ClaimVerdict, OverallVerdict } from '@/types/verification';
import { CLAIM_VERDICT_META, OVERALL_VERDICT_META } from '@/utils/verdicts';

interface ClaimVerdictBadgeProps {
  verdict: ClaimVerdict;
  compact?: boolean;
  className?: string;
}

function getClaimIcon(verdict: ClaimVerdict) {
  switch (verdict) {
    case 'SUPPORTED':
      return CheckCircle2;
    case 'PARTIALLY_SUPPORTED':
      return AlertTriangle;
    case 'UNSUPPORTED':
      return XCircle;
    case 'CONTRADICTED':
      return Ban;
    case 'NOT_VERIFIABLE':
      return HelpCircle;
  }
}

export function ClaimVerdictBadge({
  verdict,
  compact = false,
  className,
}: ClaimVerdictBadgeProps) {
  const meta = CLAIM_VERDICT_META[verdict];
  const Icon = getClaimIcon(verdict);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        meta.badgeClass,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}

interface OverallVerdictBadgeProps {
  verdict: OverallVerdict;
  size?: 'sm' | 'md';
  className?: string;
}

function getOverallIcon(verdict: OverallVerdict) {
  switch (verdict) {
    case 'SUPPORTED':
      return CheckCircle2;
    case 'PARTIALLY_SUPPORTED':
      return AlertTriangle;
    case 'NEEDS_REVIEW':
      return AlertTriangle;
    case 'NO_CLAIMS':
      return MinusCircle;
  }
}

export function OverallVerdictBadge({
  verdict,
  size = 'sm',
  className,
}: OverallVerdictBadgeProps) {
  const meta = OVERALL_VERDICT_META[verdict];
  const Icon = getOverallIcon(verdict);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold',
        size === 'md' ? 'px-3 py-1 text-xs uppercase tracking-wide' : 'px-2.5 py-0.5 text-xs',
        meta.badgeClass,
        className,
      )}
    >
      <Icon
        className={cn('shrink-0', size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5')}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}
