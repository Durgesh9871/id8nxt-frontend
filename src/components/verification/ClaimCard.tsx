import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { ClaimResult } from '@/types/verification';
import { CLAIM_VERDICT_META } from '@/utils/verdicts';
import { formatPercent } from '@/utils/format';
import { ClaimVerdictBadge } from '@/components/common/VerdictBadge';
import { EvidenceCard } from './EvidenceCard';

interface ClaimCardProps {
  claim: ClaimResult;
  totalClaims: number;
  isHighlighted?: boolean;
  onOpenMobileEvidence?: (claim: ClaimResult) => void;
}

export function ClaimCard({
  claim,
  totalClaims,
  isHighlighted = false,
  onOpenMobileEvidence,
}: ClaimCardProps) {
  const [expanded, setExpanded] = useState(true);
  const meta = CLAIM_VERDICT_META[claim.verdict];

  return (
    <article
      id={`claim-card-${claim.claim_index}`}
      className={cn(
        'rounded-xl border p-4 transition-all',
        meta.borderClass,
        meta.softBgClass,
        isHighlighted && 'ring-2 ring-primary/45 shadow-soft',
      )}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <ClaimVerdictBadge verdict={claim.verdict} />
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            Confidence {formatPercent(claim.confidence)}
          </span>
        </div>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          Claim {claim.claim_index + 1} of {totalClaims}
        </span>
      </div>

      <h3 className="text-[14px] font-semibold leading-snug text-foreground">
        {claim.claim_text}
      </h3>

      {claim.explanation && (
        <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/85">
          <span className="font-semibold text-foreground">Explanation: </span>
          {claim.explanation}
        </p>
      )}

      <div className="mt-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (
                onOpenMobileEvidence &&
                typeof window !== 'undefined' &&
                window.innerWidth < 768
              ) {
                onOpenMobileEvidence(claim);
              } else {
                setExpanded((prev) => !prev);
              }
            }}
            aria-expanded={expanded}
            className="inline-flex w-full items-center justify-between rounded-lg border border-border/80 bg-white/90 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-white"
          >
            <span className="inline-flex items-center gap-2">
              <FileText
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              Evidence ({claim.evidence.length})
            </span>
            {expanded ? (
              <ChevronUp
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
            ) : (
              <ChevronDown
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </button>
        </div>

        {expanded && (
          <div className="mt-2.5 hidden space-y-2.5 md:block">
            {claim.evidence.length > 0 ? (
              claim.evidence.map((ev) => (
                <EvidenceCard
                  key={ev.chunk_id}
                  evidence={ev}
                  verdict={claim.verdict}
                  claimOffsets={{
                    start: claim.start_offset,
                    end: claim.end_offset,
                  }}
                />
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-border bg-white/70 px-3.5 py-3 text-xs text-muted-foreground">
                No evidence passages were returned for this claim.
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
