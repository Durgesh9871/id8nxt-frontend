import { Copy, Check, Clock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { OverallVerdictBadge } from '@/components/common/VerdictBadge';
import { SupportScoreRing } from '@/components/common/SupportScoreRing';
import type { ClaimVerdict, VerificationResponse } from '@/types/verification';
import { CLAIM_VERDICT_META, OVERALL_VERDICT_META } from '@/utils/verdicts';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/utils/cn';

const VERDICT_ORDER: ClaimVerdict[] = [
  'SUPPORTED',
  'PARTIALLY_SUPPORTED',
  'UNSUPPORTED',
  'CONTRADICTED',
  'NOT_VERIFIABLE',
];

interface VerificationSummaryProps {
  result: VerificationResponse;
}

export function VerificationSummary({ result }: VerificationSummaryProps) {
  const [copied, setCopied] = useState(false);
  const overallMeta = OVERALL_VERDICT_META[result.overall_verdict];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
      toast.success('Verification result copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Unable to copy to clipboard');
    }
  };

  const countEntries = VERDICT_ORDER.filter(
    (verdict) => (result.verdict_counts[verdict] ?? 0) > 0,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {result.created_at && (
            <>
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run at {formatDateTime(result.created_at)}</span>
            </>
          )}
          <span className="font-mono text-[11px] text-muted-foreground/80">
            ID: {result.verification_id.slice(0, 8)}
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleCopy()}
          className="gap-1.5"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy result'}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-[#fbfcfb] p-4 sm:grid-cols-[1.2fr_auto_1fr] sm:items-center">
        <div className="space-y-2">
          <OverallVerdictBadge verdict={result.overall_verdict} size="md" />
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            {overallMeta.description}
          </p>
          <p className="text-xs font-medium text-foreground">
            Total claims analyzed:{' '}
            <span className="tabular-nums font-semibold">
              {result.total_claims}
            </span>
          </p>
        </div>

        <div className="flex justify-center">
          <SupportScoreRing score={result.support_score} size={92} strokeWidth={8} />
        </div>

        <div className="flex flex-col gap-1.5">
          {countEntries.length > 0 ? (
            countEntries.map((verdict) => {
              const meta = CLAIM_VERDICT_META[verdict];
              const count = result.verdict_counts[verdict] ?? 0;
              return (
                <div
                  key={verdict}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-lg border px-3 py-1.5 text-xs font-medium',
                    meta.borderClass,
                    meta.softBgClass,
                  )}
                >
                  <span className="flex items-center gap-2 text-foreground">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: meta.dotColor }}
                      aria-hidden="true"
                    />
                    {meta.label}
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {count}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="rounded-lg border border-border bg-white px-3 py-2 text-xs text-muted-foreground">
              No claim verdict counts reported.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
