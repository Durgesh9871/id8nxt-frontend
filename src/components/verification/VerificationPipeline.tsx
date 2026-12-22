import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

const PIPELINE_STEPS = [
  { key: 'claims', label: 'Extracting claims', shortLabel: 'Claims' },
  { key: 'retrieval', label: 'Running hybrid retrieval', shortLabel: 'Hybrid Retrieval' },
  { key: 'rerank', label: 'Reranking evidence', shortLabel: 'Rerank' },
  { key: 'verify', label: 'Verifying claims', shortLabel: 'Verdict' },
] as const;

interface VerificationPipelineProps {
  mode: 'loading' | 'complete';
}

export function VerificationPipeline({ mode }: VerificationPipelineProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (mode !== 'loading') {
      setActiveIndex(PIPELINE_STEPS.length);
      return;
    }

    setActiveIndex(0);
    const interval = window.setInterval(() => {
      setActiveIndex((prev) =>
        prev < PIPELINE_STEPS.length - 1 ? prev + 1 : prev,
      );
    }, 1800);

    return () => window.clearInterval(interval);
  }, [mode]);

  if (mode === 'complete') {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-border bg-[#f9faf9] px-4 py-2.5 text-xs">
        <span className="font-semibold text-foreground">
          Verification Pipeline
        </span>
        <div className="flex flex-1 flex-wrap items-center gap-2 sm:gap-3">
          {PIPELINE_STEPS.map((step, index) => (
            <div key={step.key} className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full',
                    index === PIPELINE_STEPS.length - 1
                      ? 'bg-violet-100 text-violet-700'
                      : 'bg-emerald-600 text-white',
                  )}
                >
                  {index === PIPELINE_STEPS.length - 1 ? (
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  )}
                </span>
                <span>{step.shortLabel}</span>
              </div>
              {index < PIPELINE_STEPS.length - 1 && (
                <span
                  className="hidden h-px w-6 bg-emerald-400 sm:inline-block"
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border border-border bg-white p-5 shadow-card"
      role="status"
      aria-live="polite"
      aria-label="Verification in progress"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <Loader2
          className="h-4 w-4 animate-spin text-primary"
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-semibold text-foreground">
            Verifying answer against reference document…
          </p>
          <p className="text-xs text-muted-foreground">
            Each stage runs on the FastAPI verification pipeline.
          </p>
        </div>
      </div>

      <ol className="space-y-2.5">
        {PIPELINE_STEPS.map((step, index) => {
          const isComplete = index < activeIndex;
          const isActive = index === activeIndex;

          return (
            <li
              key={step.key}
              className={cn(
                'flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm transition-colors',
                isActive && 'border-primary/30 bg-primary-soft/60',
                isComplete && 'border-emerald-200 bg-emerald-50/40',
                !isActive && !isComplete && 'border-border bg-muted/25 text-muted-foreground',
              )}
            >
              <div className="flex items-center gap-2.5">
                {isComplete ? (
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : isActive ? (
                  <Loader2
                    className="h-4 w-4 animate-spin text-primary"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="h-4 w-4 rounded-full border border-slate-300 bg-white"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={cn(
                    'font-medium',
                    isActive && 'text-primary',
                    isComplete && 'text-emerald-900',
                  )}
                >
                  {step.label}
                </span>
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {isComplete ? 'Done' : isActive ? 'In progress' : 'Pending'}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
