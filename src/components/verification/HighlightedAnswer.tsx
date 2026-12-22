import { useMemo } from 'react';
import { cn } from '@/utils/cn';
import type { ClaimResult } from '@/types/verification';
import { CLAIM_VERDICT_META } from '@/utils/verdicts';

interface HighlightedAnswerProps {
  answerText: string;
  claims: ClaimResult[];
  activeClaimIndex: number | null;
  onSelectClaim: (claimIndex: number) => void;
}

interface TextSegment {
  text: string;
  claim?: ClaimResult;
}

/**
 * Splits `answerText` using backend-provided `start_offset` and `end_offset`
 * while gracefully clamping bounds and skipping invalid or overlapping spans.
 */
function buildSegments(answerText: string, claims: ClaimResult[]): TextSegment[] {
  if (!answerText) return [];
  const validClaims = claims
    .filter(
      (c) =>
        Number.isInteger(c.start_offset) &&
        Number.isInteger(c.end_offset) &&
        c.end_offset > c.start_offset &&
        c.start_offset < answerText.length,
    )
    .map((c) => ({
      ...c,
      start_offset: Math.max(0, c.start_offset),
      end_offset: Math.min(answerText.length, c.end_offset),
    }))
    .sort((a, b) => a.start_offset - b.start_offset || a.end_offset - b.end_offset);

  if (validClaims.length === 0) {
    return [{ text: answerText }];
  }

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const claim of validClaims) {
    if (claim.start_offset < cursor) {
      continue;
    }
    if (claim.start_offset > cursor) {
      segments.push({ text: answerText.slice(cursor, claim.start_offset) });
    }
    segments.push({
      text: answerText.slice(claim.start_offset, claim.end_offset),
      claim,
    });
    cursor = claim.end_offset;
  }

  if (cursor < answerText.length) {
    segments.push({ text: answerText.slice(cursor) });
  }

  return segments;
}

export function HighlightedAnswer({
  answerText,
  claims,
  activeClaimIndex,
  onSelectClaim,
}: HighlightedAnswerProps) {
  const segments = useMemo(
    () => buildSegments(answerText, claims),
    [answerText, claims],
  );

  const hasHighlights = segments.some((s) => Boolean(s.claim));

  if (!answerText) return null;

  return (
    <div className="rounded-xl border border-border bg-[#fbfcfb] p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Annotated Answer Spans
        </h3>
        {hasHighlights && (
          <span className="text-[11px] text-muted-foreground">
            Click a highlighted claim to inspect its evidence
          </span>
        )}
      </div>

      <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
        {segments.map((segment, idx) => {
          if (!segment.claim) {
            return <span key={idx}>{segment.text}</span>;
          }
          const claim = segment.claim;
          const meta = CLAIM_VERDICT_META[claim.verdict];
          const isActive = activeClaimIndex === claim.claim_index;

          return (
            <button
              key={`${claim.claim_index}-${idx}`}
              type="button"
              onClick={() => onSelectClaim(claim.claim_index)}
              title={`Claim ${claim.claim_index + 1}: ${meta.label}`}
              className={cn(
                'inline rounded px-1 py-0.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                meta.highlightClass,
                isActive && 'ring-2 ring-offset-1 ring-primary/60',
              )}
            >
              {segment.text}
            </button>
          );
        })}
      </p>
    </div>
  );
}
