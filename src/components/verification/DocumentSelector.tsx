import { FileText, Info, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils/cn';
import type { DocumentItem } from '@/types/document';
import { ApiError } from '@/types/api';

interface DocumentSelectorProps {
  documents: DocumentItem[];
  isLoading: boolean;
  error: unknown;
  value: string;
  onChange: (documentId: string, doc: DocumentItem | null) => void;
  id?: string;
  errorMessage?: string;
}

export function DocumentSelector({
  documents,
  isLoading,
  error,
  value,
  onChange,
  id = 'document-selector',
  errorMessage,
}: DocumentSelectorProps) {
  const isEndpointMissing = error instanceof ApiError && error.isEndpointMissing;
  const systemDocs = documents.filter((d) => d.source === 'system' || d.is_default);
  const uploadedDocs = documents.filter(
    (d) => d.source !== 'system' && !d.is_default,
  );
  const selectedDoc = documents.find((d) => d.id === value) ?? null;

  const hasList = !isLoading && !error && documents.length > 0;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Document</Label>

      {hasList ? (
        <>
          <div className="relative">
            <FileText
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <select
              id={id}
              value={value}
              onChange={(e) => {
                const nextId = e.target.value;
                const doc = documents.find((d) => d.id === nextId) ?? null;
                onChange(nextId, doc);
              }}
              aria-invalid={Boolean(errorMessage)}
              className={cn(
                'flex h-10 w-full appearance-none rounded-lg border border-input bg-white pl-9 pr-8 text-sm font-medium text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
                errorMessage && 'border-red-400 focus-visible:ring-red-400',
              )}
            >
              <option value="">Select a reference document…</option>
              {systemDocs.length > 0 && (
                <optgroup label="Default / System Documents">
                  {systemDocs.map((doc) => (
                    <option
                      key={doc.id}
                      value={doc.id}
                      disabled={doc.status !== 'ready'}
                    >
                      {doc.title} ({doc.status === 'ready' ? 'Ready' : doc.status})
                    </option>
                  ))}
                </optgroup>
              )}
              {uploadedDocs.length > 0 && (
                <optgroup label="Uploaded Documents">
                  {uploadedDocs.map((doc) => (
                    <option
                      key={doc.id}
                      value={doc.id}
                      disabled={doc.status !== 'ready'}
                    >
                      {doc.title} ({doc.status === 'ready' ? 'Ready' : doc.status})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {selectedDoc && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                  aria-hidden="true"
                />
                {selectedDoc.status === 'ready' ? 'Ready' : selectedDoc.status}
              </span>
              <span>•</span>
              <span className="uppercase">{selectedDoc.file_type}</span>
              {selectedDoc.source === 'system' && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Shield className="h-3 w-3 text-primary" aria-hidden="true" />
                    Default document
                  </span>
                </>
              )}
              {selectedDoc.page_count ? (
                <>
                  <span>•</span>
                  <span>{selectedDoc.page_count} pages</span>
                </>
              ) : null}
              {selectedDoc.chunk_count ? (
                <>
                  <span>•</span>
                  <span>{selectedDoc.chunk_count.toLocaleString()} chunks</span>
                </>
              ) : null}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-2">
          <div className="relative">
            <FileText
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={id}
              value={value}
              onChange={(e) => onChange(e.target.value, null)}
              placeholder="Paste document UUID (e.g. 00000000-0000-0000-0000-000000000000)"
              aria-invalid={Boolean(errorMessage)}
              className={cn(
                'pl-9 font-mono text-xs',
                errorMessage && 'border-red-400 focus-visible:ring-red-400',
              )}
            />
          </div>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>
              {isLoading
                ? 'Loading documents from backend…'
                : isEndpointMissing
                  ? 'Document listing API (GET /documents) is not connected yet. Enter a document UUID directly to call POST /verifications.'
                  : 'No indexed documents returned yet. You can paste a valid document UUID to verify against.'}
            </span>
          </p>
        </div>
      )}

      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
