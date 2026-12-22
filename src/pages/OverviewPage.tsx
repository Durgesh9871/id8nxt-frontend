import { Link } from 'react-router-dom';
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Sparkles,
  Upload,
  ArrowRight,
  Info,
  History,
} from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { OverallVerdictBadge } from '@/components/common/VerdictBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useVerificationHistory,
  useVerificationStats,
} from '@/hooks/useHistory';
import { useDocuments } from '@/hooks/useDocuments';
import { useWorkspace } from '@/providers/WorkspaceProvider';
import { ApiError } from '@/types/api';
import { formatDateTime, formatScore } from '@/utils/format';

function formatSupportedPercentage(value: number): string {
  const rounded = Number.isInteger(value) ? value : Number(value.toFixed(1));
  return `${rounded}%`;
}

export function OverviewPage() {
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useVerificationStats();
  const {
    data: historyData,
    isLoading: historyLoading,
    error: historyError,
    refetch: refetchHistory,
  } = useVerificationHistory({ page: 1, page_size: 10 });
  const { data: docsData, isLoading: docsLoading, error: docsError } =
    useDocuments();
  const { selectedDocument } = useWorkspace();

  const historyItems = historyData?.items ?? [];
  const documents = docsData?.items ?? [];
  const totalRuns = stats?.total_runs ?? 0;

  const distribution = stats?.verdict_distribution;
  const chartData = distribution
    ? [
        {
          name: 'Supported',
          value: distribution.SUPPORTED,
          color: '#16A34A',
        },
        {
          name: 'Partially Supported',
          value: distribution.PARTIALLY_SUPPORTED,
          color: '#EAB308',
        },
        {
          name: 'Needs Review',
          value: distribution.NEEDS_REVIEW,
          color: '#DC2626',
        },
        {
          name: 'No Claims',
          value: distribution.NO_CLAIMS,
          color: '#64748B',
        },
      ].filter((d) => d.value > 0)
    : [];

  const defaultDoc =
    selectedDocument ??
    documents.find((d) => d.is_default || d.source === 'system') ??
    documents[0] ??
    null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Verification Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Monitor verification activity, verdict trends, and reference documents.
        </p>
      </div>

      {statsError && (
        <ErrorAlert
          title="Could not load verification statistics"
          message={
            statsError instanceof ApiError
              ? statsError.message
              : 'Failed to retrieve overview statistics.'
          }
          statusCode={statsError instanceof ApiError ? statsError.status : null}
          onRetry={() => void refetchStats()}
        />
      )}

      {/* 4 KPI Summary Cards matching reference layout */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Verification Runs
              </p>
              {statsLoading ? (
                <Skeleton className="mt-1.5 h-7 w-14" />
              ) : (
                <p className="mt-0.5 text-2xl font-bold tabular-nums text-foreground">
                  {statsError || !stats ? '—' : stats.total_runs}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Supported Claims
              </p>
              {statsLoading ? (
                <Skeleton className="mt-1.5 h-7 w-14" />
              ) : (
                <p className="mt-0.5 text-2xl font-bold tabular-nums text-foreground">
                  {statsError || !stats
                    ? '—'
                    : stats.total_claims === 0
                      ? '—'
                      : formatSupportedPercentage(
                          stats.supported_claim_percentage,
                        )}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Needs Review
              </p>
              {statsLoading ? (
                <Skeleton className="mt-1.5 h-7 w-14" />
              ) : (
                <p className="mt-0.5 text-2xl font-bold tabular-nums text-foreground">
                  {statsError || !stats ? '—' : stats.needs_review_runs}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Documents
              </p>
              {docsLoading ? (
                <Skeleton className="mt-1.5 h-7 w-14" />
              ) : (
                <p className="mt-0.5 text-2xl font-bold tabular-nums text-foreground">
                  {docsError ? '—' : docsData?.total ?? documents.length}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Middle grid: Verdict Distribution + Quick Actions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Verdict Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="flex h-56 items-center justify-center">
                <Skeleton className="h-44 w-44 rounded-full" />
              </div>
            ) : statsError ? (
              <EmptyState
                compact
                icon={AlertTriangle}
                title="Statistics unavailable"
                description="Unable to render verdict distribution because the statistics request failed."
                action={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void refetchStats()}
                  >
                    Retry
                  </Button>
                }
              />
            ) : chartData.length === 0 || totalRuns === 0 ? (
              <div className="flex flex-col items-center gap-5 py-4 sm:flex-row sm:justify-around">
                <div className="relative flex h-44 w-44 items-center justify-center">
                  <svg
                    className="h-full w-full"
                    viewBox="0 0 120 120"
                    aria-hidden="true"
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#E5E7EB"
                      strokeWidth="14"
                      strokeDasharray="6 6"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-bold tabular-nums text-muted-foreground">
                      0
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Total Runs
                    </span>
                  </div>
                </div>

                <div className="max-w-xs space-y-2 text-center sm:text-left">
                  <p className="text-sm font-semibold text-foreground">
                    No verification runs yet
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Run your first answer verification to populate the verdict
                    breakdown.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-[220px_1fr]">
                <div className="relative mx-auto h-[210px] w-[210px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="value"
                        stroke="none"
                      >
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold tabular-nums text-foreground">
                      {totalRuns}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Total Runs
                    </span>
                  </div>
                </div>

                <ul className="space-y-3">
                  {chartData.map((item) => {
                    const pct =
                      totalRuns > 0
                        ? Math.round((item.value / totalRuns) * 100)
                        : 0;
                    return (
                      <li
                        key={item.name}
                        className="flex items-center justify-between gap-4 text-sm"
                      >
                        <span className="flex items-center gap-2.5 text-foreground">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                            aria-hidden="true"
                          />
                          {item.name}
                        </span>
                        <span className="flex items-center gap-3 tabular-nums">
                          <span className="font-semibold text-foreground">
                            {pct}%
                          </span>
                          <span className="w-10 text-right text-muted-foreground">
                            ({item.value})
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <p className="text-sm text-muted-foreground">
              Verify an AI-generated answer against your documents or add source
              material.
            </p>
          </CardHeader>
          <CardContent className="space-y-3 pt-1">
            <Button asChild size="lg" className="w-full gap-2">
              <Link to="/verify">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Verify an answer
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg" className="w-full gap-2">
              <Link to="/documents">
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload a document
              </Link>
            </Button>

            <div className="pt-2">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <span>Default Document</span>
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <Link
                to="/documents"
                className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-primary-soft/60 px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-primary-soft"
              >
                <FileText
                  className="h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {defaultDoc
                    ? defaultDoc.title
                    : docsError
                      ? 'Unable to load documents'
                      : 'No default document loaded'}
                </span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom card: Recent Reviews */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Recent Reviews</CardTitle>
          <Link
            to="/history"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:underline"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-11 w-full rounded-lg" />
              ))}
            </div>
          ) : historyError ? (
            <ErrorAlert
              title="Could not load recent reviews"
              message={
                historyError instanceof ApiError
                  ? historyError.message
                  : 'Failed to retrieve recent verification reviews.'
              }
              statusCode={
                historyError instanceof ApiError ? historyError.status : null
              }
              onRetry={() => void refetchHistory()}
            />
          ) : historyItems.length === 0 ? (
            <EmptyState
              compact
              icon={History}
              title="No recent reviews yet"
              description="When you verify AI answers, your recent runs will appear here."
              action={
                <Button asChild size="sm">
                  <Link to="/verify">Verify an answer</Link>
                </Button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-medium text-muted-foreground">
                    <th className="pb-3 pr-4">Document</th>
                    <th className="pb-3 px-4">Score</th>
                    <th className="pb-3 px-4">Claims</th>
                    <th className="pb-3 px-4">Verdict</th>
                    <th className="pb-3 pl-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {historyItems.slice(0, 5).map((item) => (
                    <tr
                      key={item.verification_id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2 font-medium text-foreground">
                          <FileText
                            className="h-4 w-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <span className="truncate max-w-[240px]">
                            {item.document_title ||
                              `Document ${item.document_id.slice(0, 8)}`}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium tabular-nums text-foreground">
                        {formatScore(item.support_score, 2)}
                      </td>
                      <td className="py-3 px-4 tabular-nums text-foreground">
                        {item.total_claims}
                      </td>
                      <td className="py-3 px-4">
                        <OverallVerdictBadge verdict={item.overall_verdict} />
                      </td>
                      <td className="py-3 pl-4 text-right text-xs text-muted-foreground whitespace-nowrap">
                        {formatDateTime(item.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
