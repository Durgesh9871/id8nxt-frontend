import { Fragment, useState } from 'react';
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
import { EndpointPendingBanner } from '@/components/common/EndpointPendingBanner';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { OverallVerdictBadge } from '@/components/common/VerdictBadge';
import { useVerificationHistory } from '@/hooks/useHistory';
import { useDocuments } from '@/hooks/useDocuments';
import { ApiError } from '@/types/api';
import type { OverallVerdict } from '@/types/verification';
import { formatDateTime, formatScore } from '@/utils/format';

const PAGE_SIZE = 10;

export function ReviewHistoryPage() {
  const [search, setSearch] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [verdict, setVerdict] = useState<OverallVerdict | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: docsData } = useDocuments();
  const documents = docsData?.items ?? [];

  const { data, isLoading, error, refetch } = useVerificationHistory({
    search: search.trim() || undefined,
    document_id: documentId || undefined,
    verdict: verdict || undefined,
    date_from: dateFrom || undefined,
    page,
    page_size: PAGE_SIZE,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const isEndpointMissing = error instanceof ApiError && error.isEndpointMissing;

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

      {isEndpointMissing && (
        <EndpointPendingBanner
          endpoint="GET /verifications"
          description="Past verification history will appear here once the FastAPI history endpoint is connected. No mock history entries are displayed."
        />
      )}

      {!isEndpointMissing && error && (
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
              Verification Runs ({isEndpointMissing ? '—' : total})
            </CardTitle>
            {(search || documentId || verdict || dateFrom) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('');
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
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search answer text or ID…"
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
                isEndpointMissing
                  ? 'History API not connected yet'
                  : 'No verification reviews found'
              }
              description={
                isEndpointMissing
                  ? 'Once GET /verifications is available, completed verification runs will be searchable and expandable here.'
                  : 'Try adjusting your filters or run a verification on the Verify Answer page.'
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-medium text-muted-foreground">
                    <th className="w-8 pb-3" aria-label="Expand" />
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
                    return (
                      <Fragment key={item.verification_id}>
                        <tr
                          onClick={() =>
                            setExpandedId(isExpanded ? null : item.verification_id)
                          }
                          className="cursor-pointer transition-colors hover:bg-muted/40"
                        >
                          <td className="py-3 pr-1 text-muted-foreground">
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            )}
                          </td>
                          <td className="py-3 pr-4 text-xs text-muted-foreground whitespace-nowrap">
                            {formatDateTime(item.created_at)}
                          </td>
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                              <FileText
                                className="h-3.5 w-3.5 text-muted-foreground"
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
                          <tr className="bg-[#fafbfa]">
                            <td colSpan={7} className="px-6 py-4 text-xs">
                              <div className="space-y-2">
                                <p className="font-mono text-[11px] text-muted-foreground">
                                  Verification ID: {item.verification_id}
                                </p>
                                <p className="leading-relaxed text-foreground">
                                  {item.answer_preview}
                                </p>
                                {item.result && item.result.claims.length > 0 && (
                                  <div className="pt-2 space-y-1.5">
                                    <p className="font-semibold text-foreground">
                                      Claims ({item.result.claims.length})
                                    </p>
                                    {item.result.claims.map((c) => (
                                      <div
                                        key={c.claim_index}
                                        className="rounded-lg border border-border bg-white px-3 py-2"
                                      >
                                        <span className="font-medium text-foreground">
                                          {c.claim_text}
                                        </span>
                                        <span className="ml-2 text-muted-foreground">
                                          ({c.verdict})
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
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
              {!isEndpointMissing ? ` • ${total} total` : ''}
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || isLoading || isEndpointMissing}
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
                disabled={page >= totalPages || isLoading || isEndpointMissing}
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
