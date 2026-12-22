import { Fragment, useEffect, useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  History,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import {
  ClaimVerdictBadge,
  OverallVerdictBadge,
} from '@/components/common/VerdictBadge';
import {
  useVerificationDetail,
  useVerificationHistory,
} from '@/hooks/useHistory';
import { useDocuments } from '@/hooks/useDocuments';
import { ApiError } from '@/types/api';
import type { OverallVerdict } from '@/types/verification';
import { formatDateTime, formatPercent, formatScore } from '@/utils/format';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

function ExpandedHistoryRow({ verificationId }: { verificationId: string }) {
  const {
    data: detail,
    isLoading,
    error,
    refetch,
  } = useVerificationDetail(verificationId);

  return (
    <tr className="bg-[#fafbfa]">
      <td colSpan={7} className="px-6 py-4 text-xs">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] text-muted-foreground">
              Verification ID: {verificationId}
            </p>
            {detail && (
              <span className="text-[11px] text-muted-foreground">
                {detail.total_claims}{' '}
                {detail.total_claims === 1 ? 'claim' : 'claims'} • Support score{' '}
                {formatScore(detail.support_score, 2)}
              </span>
            )}
          </div>

          {isLoading && (
            <div className="space-y-2.5" role="status" aria-label="Loading verification details">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-20 w-full rounded-lg" />
            </div>
          )}

          {!isLoading && error && (
            <ErrorAlert
              title="Could not load verification details"
              message={
                error instanceof ApiError
                  ? error.message
                  : 'Failed to retrieve details for this verification run.'
              }
              statusCode={error instanceof ApiError ? error.status : null}
              onRetry={() => void refetch()}
            />
          )}

          {!isLoading && !error && detail && (
            <>
              <div className="space-y-1.5">
                <p className="font-semibold text-foreground">
                  Complete Answer
                </p>
                <div className="whitespace-pre-wrap rounded-lg border border-border bg-white px-3.5 py-3 text-[13px] leading-relaxed text-foreground">
                  {detail.answer_text}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-foreground">
                  Claims ({detail.claims.length})
                </p>

                {detail.claims.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border bg-white px-3.5 py-3 text-muted-foreground">
                    No factual claims were extracted for this answer.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {detail.claims.map((claim) => (
                      <div
                        key={claim.claim_index}
                        className="space-y-2 rounded-lg border border-border bg-white px-4 py-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <ClaimVerdictBadge verdict={claim.verdict} />
                          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-muted-foreground tabular-nums">
                            <span>
                              Confidence {formatPercent(claim.confidence)}
                            </span>
                            <span>
                              {claim.evidence.length}{' '}
                              {claim.evidence.length === 1
                                ? 'evidence source'
                                : 'evidence sources'}
                            </span>
                          </div>
                        </div>

                        <p className="text-[13px] font-semibold leading-snug text-foreground">
                          {claim.claim_text}
                        </p>

                        {claim.explanation && (
                          <p className="text-xs leading-relaxed text-foreground/85">
                            <span className="font-semibold text-foreground">
                              Explanation:{' '}
                            </span>
                            {claim.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

export function ReviewHistoryPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [verdict, setVerdict] = useState<OverallVerdict | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = searchInput.trim();
      setDebouncedSearch((prev) => {
        if (prev !== next) {
          setPage(1);
        }
        return next;
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data: docsData } = useDocuments();
  const documents = docsData?.items ?? [];

  const { data, isLoading, error, refetch } = useVerificationHistory({
    search: debouncedSearch || undefined,
    document_id: documentId || undefined,
    verdict: verdict || undefined,
    date_from: dateFrom || undefined,
    page,
    page_size: PAGE_SIZE,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(searchInput || documentId || verdict || dateFrom);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Review History
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search, filter, and inspect past answer verification runs.
        </p>
      </div>

      {error && (
        <ErrorAlert
          title="Could not load review history"
          message={
            error instanceof ApiError
              ? error.message
              : 'Failed to retrieve verification history.'
          }
          statusCode={error instanceof ApiError ? error.status : null}
          onRetry={() => void refetch()}
        />
      )}

      <Card>
        <CardHeader className="space-y-4 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>
              Verification Runs ({error ? '—' : total})
            </CardTitle>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setDocumentId('');
                  setVerdict('');
                  setDateFrom('');
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.9fr]">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search answer text, document title, or ID…"
                aria-label="Search review history"
                className="pl-9 text-sm"
              />
            </div>

            <select
              value={documentId}
              onChange={(e) => {
                setDocumentId(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by document"
              className="h-10 rounded-lg border border-input bg-white px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All documents</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.title}
                </option>
              ))}
            </select>

            <select
              value={verdict}
              onChange={(e) => {
                setVerdict(e.target.value as OverallVerdict | '');
                setPage(1);
              }}
              aria-label="Filter by verdict"
              className="h-10 rounded-lg border border-input bg-white px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All verdicts</option>
              <option value="SUPPORTED">Supported</option>
              <option value="PARTIALLY_SUPPORTED">Partially Supported</option>
              <option value="NEEDS_REVIEW">Needs Review</option>
              <option value="NO_CLAIMS">No Claims</option>
            </select>

            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              aria-label="Filter from date"
              className="text-sm"
            />
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Skeleton key={idx} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={History}
              title={
                hasFilters
                  ? 'No matching verification reviews'
                  : 'No verification reviews yet'
              }
              description={
                hasFilters
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Run a verification on the Verify Answer page to see it recorded here.'
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-medium text-muted-foreground">
                    <th className="w-10 pb-3" aria-label="Expand" />
                    <th className="pb-3 pr-4">Time</th>
                    <th className="pb-3 px-3">Document</th>
                    <th className="pb-3 px-3">Answer Preview</th>
                    <th className="pb-3 px-3">Verdict</th>
                    <th className="pb-3 px-3 text-right">Support Score</th>
                    <th className="pb-3 pl-3 text-right">Claims</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {items.map((item) => {
                    const isExpanded = expandedId === item.verification_id;
                    const toggleRow = () =>
                      setExpandedId(isExpanded ? null : item.verification_id);

                    return (
                      <Fragment key={item.verification_id}>
                        <tr
                          onClick={toggleRow}
                          className="cursor-pointer transition-colors hover:bg-muted/40"
                        >
                          <td className="py-3 pr-1">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-label={
                                isExpanded
                                  ? 'Collapse verification details'
                                  : 'Expand verification details'
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRow();
                              }}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </td>
                          <td className="py-3 pr-4 text-xs text-muted-foreground whitespace-nowrap">
                            {formatDateTime(item.created_at)}
                          </td>
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                              <FileText
                                className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <span className="truncate max-w-[160px]">
                                {item.document_title ||
                                  item.document_id.slice(0, 8)}
                              </span>
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="block truncate max-w-[260px] text-foreground/85">
                              {item.answer_preview}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <OverallVerdictBadge verdict={item.overall_verdict} />
                          </td>
                          <td className="py-3 px-3 text-right font-semibold tabular-nums text-foreground">
                            {formatScore(item.support_score, 2)}
                          </td>
                          <td className="py-3 pl-3 text-right tabular-nums text-foreground">
                            {item.total_claims}
                          </td>
                        </tr>
                        {isExpanded && (
                          <ExpandedHistoryRow
                            verificationId={item.verification_id}
                          />
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
            <span>
              Page {page} of {totalPages}
              {!error ? ` • ${total} total` : ''}
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || isLoading || Boolean(error)}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="gap-1"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isLoading || Boolean(error)}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="gap-1"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
