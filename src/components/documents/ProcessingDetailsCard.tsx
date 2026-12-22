import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/utils/cn';
import type { DocumentItem, DocumentProcessingStatus } from '@/types/document';

const PROCESSING_STEPS: Array<{
  key: DocumentProcessingStatus;
  label: string;
  description: string;
}> = [
  { key: 'uploading', label: 'Uploading', description: 'Sending file securely to FastAPI' },
  { key: 'parsing', label: 'Parsing', description: 'Extracting readable text from file' },
  { key: 'chunking', label: 'Chunking', description: 'Splitting content into passages' },
  { key: 'embedding', label: 'Embedding', description: 'Generating vector representations' },
  { key: 'indexing', label: 'Indexing', description: 'Writing passages to search index' },
];

const ORDER: Record<DocumentProcessingStatus, number> = {
  uploading: 0,
  parsing: 1,
  chunking: 2,
  embedding: 3,
  indexing: 4,
  ready: 5,
  failed: -1,
};

interface ProcessingDetailsCardProps {
  document: DocumentItem | null;
}

export function ProcessingDetailsCard({ document }: ProcessingDetailsCardProps) {
  const currentOrder = document ? ORDER[document.status] : -2;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Processing details</CardTitle>
        <p className="text-xs text-muted-foreground">
          {document
            ? `${document.title} • ${document.status}`
            : 'Pipeline stages shown when a document is selected or uploaded.'}
        </p>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {PROCESSING_STEPS.map((step, idx) => {
            const isComplete = document ? currentOrder > idx || document.status === 'ready' : false;
            const isActive = document ? currentOrder === idx : false;
            const isFailed = document ? document.status === 'failed' && idx === 0 : false;

            return (
              <li key={step.key} className="flex items-start gap-3">
                <div className="mt-0.5 flex flex-col items-center">
                  {isComplete ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  ) : isFailed ? (
                    <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
                  ) : isActive ? (
                    <Loader2 className="h-4 w-4 animate-spin text-amber-600" aria-hidden="true" />
                  ) : (
                    <span
                      className="h-4 w-4 rounded-full border border-slate-300 bg-white"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      'text-xs font-semibold',
                      isComplete && 'text-emerald-800',
                      isActive && 'text-amber-800',
                      isFailed && 'text-red-700',
                      !isComplete && !isActive && !isFailed && 'text-foreground/75',
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
