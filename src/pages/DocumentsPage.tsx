import { useEffect, useRef, useState, type DragEvent } from 'react';
import {
  UploadCloud,
  FileText,
  Search,
  RefreshCw,
  Trash2,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  XCircle,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { ProcessingDetailsCard } from '@/components/documents/ProcessingDetailsCard';
import {
  useDeleteDocument,
  useDocuments,
  useRetryDocument,
  useUploadDocument,
} from '@/hooks/useDocuments';
import { useWorkspace } from '@/providers/WorkspaceProvider';
import { validateUploadFile } from '@/schemas/document';
import { ApiError } from '@/types/api';
import type { DocumentItem, DocumentProcessingStatus } from '@/types/document';
import { formatDateTime, formatFileSize } from '@/utils/format';
import { cn } from '@/utils/cn';

function StatusPill({
  status,
  progress,
}: {
  status: DocumentProcessingStatus;
  progress?: number | null;
}) {
  switch (status) {
    case 'ready':
      return (
        <Badge variant="success">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          Ready
        </Badge>
      );
    case 'failed':
      return (
        <Badge variant="danger">
          <XCircle className="h-3 w-3" aria-hidden="true" />
          Failed
        </Badge>
      );
    default:
      return (
        <Badge variant="warning">
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          <span className="capitalize">
            {status}
            {typeof progress === 'number' ? ` ${Math.round(progress)}%` : ''}
          </span>
        </Badge>
      );
  }
}

export function DocumentsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [inspectedDoc, setInspectedDoc] = useState<DocumentItem | null>(null);

  const { data, isLoading, error, refetch } = useDocuments();
  const uploadMutation = useUploadDocument();
  const retryMutation = useRetryDocument();
  const deleteMutation = useDeleteDocument();
  const { selectedDocumentId, setSelectedDocument } = useWorkspace();

  const documents = data?.items ?? [];
  const isEndpointMissing = error instanceof ApiError && error.isEndpointMissing;

  useEffect(() => {
    if (!inspectedDoc) return;
    const latest = documents.find((document) => document.id === inspectedDoc.id);
    if (latest && latest !== inspectedDoc) setInspectedDoc(latest);
  }, [documents, inspectedDoc]);

  const filteredDocuments = documents.filter((doc) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      doc.title.toLowerCase().includes(q) ||
      doc.filename.toLowerCase().includes(q) ||
      doc.file_type.toLowerCase().includes(q)
    );
  });

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    setValidationError(null);
    setDuplicateWarning(null);

    const err = validateUploadFile(file);
    if (err) {
      setValidationError(err);
      return;
    }

    uploadMutation.mutate(file, {
      onSuccess: (result) => {
        const created = result.document;
        if (result.is_duplicate) {
          setDuplicateWarning(
            `"${file.name}" matches the existing document "${created.title}" (${result.duplicate_reason === 'TEXT_CHECKSUM' ? 'same extracted text' : 'same file'}).`,
          );
          toast.info('Duplicate detected; existing document selected.');
        } else {
          toast.success(`Uploaded "${created.title}". Indexing started.`);
        }
        setInspectedDoc(created);
      },
      onError: (mutationError) => {
        if (mutationError instanceof ApiError && mutationError.status === 409) {
          setDuplicateWarning(
            `"${file.name}" already exists or has identical content.`,
          );
        } else if (
          mutationError instanceof ApiError &&
          mutationError.isEndpointMissing
        ) {
          toast.error('Document upload API (POST /documents) is not connected yet.');
        } else {
          toast.error(
            mutationError instanceof ApiError
              ? mutationError.message
              : 'Upload failed.',
          );
        }
      },
    });
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleFileSelected(file);
  };

  const handleRetryDoc = (docId: string) => {
    retryMutation.mutate(docId, {
      onSuccess: () => toast.success('Processing restarted'),
      onError: (err) =>
        toast.error(
          err instanceof ApiError ? err.message : 'Unable to retry processing.',
        ),
    });
  };

  const handleDeleteDoc = (doc: DocumentItem) => {
    deleteMutation.mutate(doc.id, {
      onSuccess: () => {
        toast.success(`Deleted "${doc.title}"`);
        if (inspectedDoc?.id === doc.id) setInspectedDoc(null);
        if (selectedDocumentId === doc.id) setSelectedDocument(null);
      },
      onError: (err) =>
        toast.error(
          err instanceof ApiError ? err.message : 'Unable to delete document.',
        ),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Reference Documents
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload and manage your trusted knowledge sources for answer verification
            and grounded responses.
          </p>
        </div>

        {duplicateWarning && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 shadow-sm sm:max-w-sm"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div className="flex-1">
              <p className="font-semibold">Duplicate document</p>
              <p className="mt-0.5 text-amber-900">{duplicateWarning}</p>
            </div>
            <button
              type="button"
              onClick={() => setDuplicateWarning(null)}
              aria-label="Dismiss duplicate warning"
              className="text-amber-700 hover:text-amber-950"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {!isEndpointMissing && error && (
        <ErrorAlert
          title="Could not load documents"
          message={
            error instanceof ApiError
              ? error.message
              : 'Failed to retrieve reference documents.'
          }
          statusCode={error instanceof ApiError ? error.status : null}
          onRetry={() => void refetch()}
        />
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
        <div className="space-y-5">
          {/* Drag-and-drop upload zone matching Reference Image 4 */}
          <Card>
            <CardContent className="p-5">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                className={cn(
                  'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors',
                  isDragging
                    ? 'border-primary bg-primary-soft/50'
                    : 'border-border bg-[#fafbfa]',
                )}
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <UploadCloud className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  Drag and drop PDF or TXT files here
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Supported formats: PDF, TXT • Max file size: 10 MB per file
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  className="sr-only"
                  aria-label="Upload PDF or TXT reference document"
                  onChange={(e) => {
                    handleFileSelected(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />

                <Button
                  type="button"
                  className="mt-4 gap-2"
                  disabled={uploadMutation.isPending}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  )}
                  {uploadMutation.isPending ? 'Uploading…' : 'Choose file'}
                </Button>

                {validationError && (
                  <p role="alert" className="mt-3 text-xs font-medium text-red-600">
                    {validationError}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Documents table card */}
          <Card>
            <CardHeader className="flex flex-col gap-3 space-y-0 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Documents ({isEndpointMissing ? '—' : documents.length})</CardTitle>
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search documents…"
                  aria-label="Search documents"
                  className="h-9 pl-9 text-xs"
                />
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-lg" />
                  ))}
                </div>
              ) : filteredDocuments.length === 0 ? (
                <EmptyState
                  compact
                  icon={FileText}
                  title={
                    isEndpointMissing
                      ? 'Document API not connected yet'
                      : searchQuery
                        ? 'No matching documents'
                        : 'No documents yet'
                  }
                  description={
                    isEndpointMissing
                      ? 'Once GET /documents is live on FastAPI, the default Privacy Policy and uploaded PDF/TXT files will appear here.'
                      : searchQuery
                        ? 'Try clearing your search filter.'
                        : 'Upload a PDF or TXT document above to index it for verification.'
                  }
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs font-medium text-muted-foreground">
                        <th className="pb-3 pr-4">Document</th>
                        <th className="pb-3 px-3">Source</th>
                        <th className="pb-3 px-3">Type</th>
                        <th className="pb-3 px-3">Chunks</th>
                        <th className="pb-3 px-3">Status</th>
                        <th className="pb-3 px-3">Updated</th>
                        <th className="pb-3 pl-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {filteredDocuments.map((doc) => {
                        const isSelected = selectedDocumentId === doc.id;
                        return (
                          <tr
                            key={doc.id}
                            onClick={() => setInspectedDoc(doc)}
                            className={cn(
                              'cursor-pointer transition-colors hover:bg-muted/40',
                              isSelected && 'bg-primary-soft/35',
                            )}
                          >
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className={cn(
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-[10px] font-bold uppercase',
                                    doc.file_type === 'pdf'
                                      ? 'border-red-100 bg-red-50 text-red-700'
                                      : 'border-violet-100 bg-violet-50 text-violet-700',
                                  )}
                                >
                                  {doc.file_type}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-foreground">
                                    {doc.title}
                                  </p>
                                  <p className="truncate text-[11px] text-muted-foreground">
                                    {doc.filename}
                                    {doc.file_size_bytes
                                      ? ` • ${formatFileSize(doc.file_size_bytes)}`
                                      : ''}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-xs">
                              {doc.source === 'system' || doc.is_default ? (
                                <span className="inline-flex items-center gap-1 font-medium text-primary">
                                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                                  Default
                                </span>
                              ) : (
                                <span className="text-muted-foreground">Uploaded</span>
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <span className="rounded border border-border bg-muted/50 px-1.5 py-0.5 text-[11px] font-medium uppercase text-foreground">
                                {doc.file_type}
                              </span>
                            </td>
                            <td className="py-3 px-3 tabular-nums text-xs text-foreground">
                              {doc.chunk_count !== null && doc.chunk_count !== undefined
                                ? doc.chunk_count.toLocaleString()
                                : '—'}
                            </td>
                            <td className="py-3 px-3">
                              <StatusPill status={doc.status} progress={doc.progress} />
                            </td>
                            <td className="py-3 px-3 text-xs text-muted-foreground whitespace-nowrap">
                              {formatDateTime(doc.updated_at || doc.created_at)}
                            </td>
                            <td
                              className="py-3 pl-3 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                {doc.status === 'ready' && (
                                  <Button
                                    type="button"
                                    variant={isSelected ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => {
                                      setSelectedDocument(doc);
                                      toast.success(`Active document: ${doc.title}`);
                                    }}
                                  >
                                    {isSelected ? 'Active' : 'Use'}
                                  </Button>
                                )}
                                {doc.status === 'failed' && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRetryDoc(doc.id)}
                                    disabled={retryMutation.isPending}
                                    className="gap-1"
                                  >
                                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                                    Retry
                                  </Button>
                                )}
                                {doc.can_delete && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Delete ${doc.title}`}
                                    disabled={deleteMutation.isPending}
                                    onClick={() => handleDeleteDoc(doc)}
                                    className="h-8 w-8 text-muted-foreground hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right rail: Processing details + built-in default document slot */}
        <div className="space-y-4">
          <ProcessingDetailsCard document={inspectedDoc} />

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Default Knowledge Source</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-primary-soft/50 p-3">
                <Shield
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="font-semibold text-foreground">Privacy Policy</p>
                  <p className="leading-relaxed text-muted-foreground">
                    Built-in system document slot for immediate verification once
                    returned by the backend.
                  </p>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Default system documents cannot be deleted. Uploaded PDF and TXT
                files appear separately in your document list.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
