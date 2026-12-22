import { useState } from 'react';
import { ChevronDown, ChevronRight, FileText } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { ClaimVerdict, EvidenceItem } from '@/types/verification';
import { CLAIM_VERDICT_META } from '@/utils/verdicts';
import { formatScore } from '@/utils/format';

interface EvidenceCardProps {
  evidence: EvidenceItem;
  verdict?: ClaimVerdict;
  claimOffsets?: { start: number; end: number };
}

export function EvidenceCard({
  evidence,
  verdict,
  claimOffsets,
}: EvidenceCardProps) {
  const [showTech, setShowTech] = useState(false);
  const accentBar = verdict
    ? CLAIM_VERDICT_META[verdict].accentBarClass
    : 'bg-primary';

  const sectionLabel = evidence.section_title?.trim() || 'Referenced section';

  return (
    <div className="rounded-lg border border-border bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-foreground">
          <FileText
            className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="truncate">{sectionLabel}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {evidence.page_number !== null && evidence.page_number !== undefined && (
            <span className="rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              Page {evidence.page_number}
            </span>
          )}
        </div>
      </div>

      <div className="relative pl-3.5">
        <span
          className={cn(
            'absolute inset-y-0.5 left-0 w-[3px] rounded-full',
            accentBar,
          )}
          aria-hidden="true"
        />
        <blockquote className="text-[13px] leading-relaxed text-foreground/90">
          “{evidence.content}”
        </blockquote>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2">
        <button
          type="button"
          onClick={() => setShowTech((prev) => !prev)}
          aria-expanded={showTech}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {showTech ? (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Technical details
        </button>

        {evidence.reranker_score !== null &&
          evidence.reranker_score !== undefined && (
            <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
              Relevance {formatScore(evidence.reranker_score, 2)}
            </span>
          )}
      </div>

      {showTech && (
        <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1.5 rounded-md border border-border/70 bg-muted/40 px-3 py-2 text-[11px] sm:grid-cols-2">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Chunk ID</dt>
            <dd className="truncate font-mono text-foreground" title={evidence.chunk_id}>
              {evidence.chunk_id.slice(0, 12)}…
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Reranker score</dt>
            <dd className="font-mono text-foreground tabular-nums">
              {formatScore(evidence.reranker_score, 4)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Fused score</dt>
            <dd className="font-mono text-foreground tabular-nums">
              {formatScore(evidence.fused_score, 4)}
            </dd>
          </div>
          {claimOffsets && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Offsets</dt>
              <dd className="font-mono text-foreground tabular-nums">
                {claimOffsets.start}–{claimOffsets.end}
              </dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
