import {
  Target,
  SearchCheck,
  Quote,
  Scale,
  ShieldAlert,
  Timer,
  Shuffle,
  Info,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const EVALUATION_METRICS = [
  {
    title: 'Retrieval precision',
    description:
      'Share of retrieved evidence chunks that are truly relevant to each extracted claim.',
    icon: Target,
    group: 'Retrieval',
  },
  {
    title: 'Retrieval recall',
    description:
      'Share of all relevant source passages successfully retrieved from the reference index.',
    icon: SearchCheck,
    group: 'Retrieval',
  },
  {
    title: 'Citation validity',
    description:
      'Percentage of returned citations whose page number, section, and quote match the source document.',
    icon: Quote,
    group: 'Grounding',
  },
  {
    title: 'Verdict agreement',
    description:
      'Agreement between model-assigned claim verdicts and human-annotated benchmark labels.',
    icon: Scale,
    group: 'Verdicts',
  },
  {
    title: 'Unsupported-claim detection',
    description:
      'Recall and F1 score for catching unsupported or contradicted statements in AI answers.',
    icon: ShieldAlert,
    group: 'Verdicts',
  },
  {
    title: 'Average latency',
    description:
      'End-to-end duration across claim extraction, hybrid retrieval, reranking, and verification.',
    icon: Timer,
    group: 'Operations',
  },
  {
    title: 'Provider fallback rate',
    description:
      'Frequency of requests routed to backup LLM providers due to timeouts or rate limits.',
    icon: Shuffle,
    group: 'Operations',
  },
] as const;

export function EvaluationPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Evaluation
        </h1>
        <p className="text-sm text-muted-foreground">
          Quality and reliability metrics for future offline benchmark runs.
        </p>
      </div>

      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-border bg-white px-4 py-3.5 text-sm shadow-card"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">
            Benchmark evaluation not executed yet
          </p>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            This dashboard displays the planned evaluation suite structure. All
            metrics remain explicitly marked as “Not evaluated yet” until real
            evaluation runs are reported by the backend.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {EVALUATION_METRICS.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title} className="flex flex-col">
              <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{metric.title}</CardTitle>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {metric.group}
                    </span>
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0 text-[11px]">
                  Not evaluated yet
                </Badge>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-2">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {metric.description}
                </p>
                <div className="flex items-baseline justify-between border-t border-border/70 pt-3">
                  <span className="text-2xl font-bold text-muted-foreground/70">
                    —
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Awaiting benchmark data
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
