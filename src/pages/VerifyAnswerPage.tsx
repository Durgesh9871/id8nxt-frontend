import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck, Sparkles, RotateCcw, Eraser } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/input';
import {
  Dialog,
  DialogDescription,
  DialogTitle,
  SheetCloseButton,
  SheetContent,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { ClaimVerdictBadge } from '@/components/common/VerdictBadge';
import { DocumentSelector } from '@/components/verification/DocumentSelector';
import { VerificationPipeline } from '@/components/verification/VerificationPipeline';
import { VerificationSummary } from '@/components/verification/VerificationSummary';
import { HighlightedAnswer } from '@/components/verification/HighlightedAnswer';
import { ClaimCard } from '@/components/verification/ClaimCard';
import { EvidenceCard } from '@/components/verification/EvidenceCard';
import { useDocuments } from '@/hooks/useDocuments';
import { useVerifyAnswer } from '@/hooks/useVerifyAnswer';
import { useWorkspace } from '@/providers/WorkspaceProvider';
import {
  verifyAnswerFormSchema,
  type VerifyAnswerFormValues,
} from '@/schemas/verification';
import type { ClaimResult, VerificationResponse } from '@/types/verification';
import { ApiError } from '@/types/api';
import { MAX_ANSWER_LENGTH, RECOMMENDED_ANSWER_LENGTH } from '@/utils/constants';
import { cn } from '@/utils/cn';

const EXAMPLE_ANSWER =
  '1. We only share personal information with service providers for business purposes.\n2. We keep personal information for at most 12 months after account closure.';

const ASK_QUESTIONS = [
  '1. Durgesh worked on mira ai, google , aci , Microsoft',
  '2. Durgesh worked is an ai engineer',
  '3. Durgesh worked on frontend sometimes and he is frontend developer as well',
] as const;

export function VerifyAnswerPage() {
  const { data: docData, isLoading: docsLoading, error: docsError } = useDocuments();
  const documents = docData?.items ?? [];
  const {
    selectedDocumentId,
    selectedDocument,
    setSelectedDocument,
    setSelectedDocumentId,
  } = useWorkspace();

  const verifyMutation = useVerifyAnswer();
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [verifiedText, setVerifiedText] = useState('');
  const [activeClaimIndex, setActiveClaimIndex] = useState<number | null>(null);
  const [mobileEvidenceClaim, setMobileEvidenceClaim] =
    useState<ClaimResult | null>(null);
  const [lastSubmittedPayload, setLastSubmittedPayload] =
    useState<VerifyAnswerFormValues | null>(null);

  const form = useForm<VerifyAnswerFormValues>({
    resolver: zodResolver(verifyAnswerFormSchema),
    defaultValues: {
      document_id: selectedDocumentId,
      answer_text: '',
    },
  });

  const watchedDocId = form.watch('document_id');
  const watchedAnswer = form.watch('answer_text');
  const charCount = watchedAnswer.length;

  useEffect(() => {
    if (!watchedDocId && selectedDocumentId) {
      form.setValue('document_id', selectedDocumentId, { shouldValidate: false });
    }
  }, [selectedDocumentId, watchedDocId, form]);

  useEffect(() => {
    if (!watchedDocId && documents.length > 0) {
      const defaultDoc =
        documents.find((d) => d.is_default && d.status === 'ready') ??
        documents.find((d) => d.source === 'system' && d.status === 'ready') ??
        documents.find((d) => d.status === 'ready');
      if (defaultDoc) {
        form.setValue('document_id', defaultDoc.id);
        setSelectedDocument(defaultDoc);
      }
    }
  }, [documents, watchedDocId, form, setSelectedDocument]);

  useEffect(() => {
    if (!selectedDocumentId) return;
    const latest = documents.find((document) => document.id === selectedDocumentId);
    if (
      latest &&
      (!selectedDocument ||
        latest.updated_at !== selectedDocument.updated_at ||
        latest.status !== selectedDocument.status)
    ) {
      setSelectedDocument(latest);
    }
  }, [documents, selectedDocument, selectedDocumentId, setSelectedDocument]);

  const selectedDocumentIsReady =
    !watchedDocId ||
    documents.find((document) => document.id === watchedDocId)?.status === 'ready';

  const executeVerification = (values: VerifyAnswerFormValues) => {
    setLastSubmittedPayload(values);
    setActiveClaimIndex(null);
    verifyMutation.mutate(
      {
        document_id: values.document_id.trim(),
        answer_text: values.answer_text.trim(),
      },
      {
        onSuccess: (data) => {
          setResult({
            ...data,
            created_at: data.created_at ?? new Date().toISOString(),
          });
          setVerifiedText(values.answer_text.trim());
          toast.success('Verification complete');
        },
        onError: (err) => {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Verification failed. Please try again.';
          toast.error(message);
        },
      },
    );
  };

  const handleSubmit = form.handleSubmit(executeVerification);

  const handleClear = () => {
    form.setValue('answer_text', '', { shouldValidate: false });
    form.clearErrors('answer_text');
    setResult(null);
    setVerifiedText('');
    setActiveClaimIndex(null);
    verifyMutation.reset();
  };

  const handleUseExample = () => {
    form.setValue('answer_text', EXAMPLE_ANSWER, { shouldValidate: true });
  };

  const handleSelectClaim = (claimIndex: number) => {
    setActiveClaimIndex(claimIndex);
    const el = document.getElementById(`claim-card-${claimIndex}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const apiError =
    verifyMutation.error instanceof ApiError
      ? verifyMutation.error
      : verifyMutation.error
        ? new ApiError({
            message: verifyMutation.error.message,
            status: null,
            code: 'UNKNOWN',
          })
        : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Verify Answer
        </h1>
        <p className="text-sm text-muted-foreground">
          Check whether an AI-generated answer is supported by your document, and
          see claim-level evidence.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.28fr)] lg:items-start">
        {/* Left column: Verification input form */}
        <Card className="lg:sticky lg:top-[88px]">
          <CardHeader className="pb-4">
            <CardTitle>Input</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <DocumentSelector
                documents={documents}
                isLoading={docsLoading}
                error={docsError}
                value={watchedDocId}
                errorMessage={form.formState.errors.document_id?.message}
                onChange={(nextId, doc) => {
                  form.setValue('document_id', nextId, { shouldValidate: true });
                  if (doc) {
                    setSelectedDocument(doc);
                  } else {
                    setSelectedDocumentId(nextId);
                  }
                }}
              />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="answer-text">AI answer to verify</Label>
                  <button
                    type="button"
                    onClick={handleUseExample}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-primary transition-colors hover:bg-primary-soft"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Example answer
                  </button>
                </div>

                <Textarea
                  id="answer-text"
                  {...form.register('answer_text')}
                  placeholder="Paste the AI-generated answer you want to verify against the selected document…"
                  rows={8}
                  aria-invalid={Boolean(form.formState.errors.answer_text)}
                  aria-describedby="answer-char-count answer-error"
                  className={cn(
                    'min-h-[220px] text-sm leading-relaxed',
                    form.formState.errors.answer_text &&
                      'border-red-400 focus-visible:ring-red-400',
                  )}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div id="answer-error" role="alert" className="text-red-600 font-medium">
                    {form.formState.errors.answer_text?.message ?? ''}
                  </div>
                  <div
                    id="answer-char-count"
                    className={cn(
                      'ml-auto tabular-nums text-muted-foreground',
                      charCount > MAX_ANSWER_LENGTH && 'font-semibold text-red-600',
                      charCount > RECOMMENDED_ANSWER_LENGTH &&
                        charCount <= MAX_ANSWER_LENGTH &&
                        'text-amber-700',
                    )}
                  >
                    {charCount.toLocaleString()} / {MAX_ANSWER_LENGTH.toLocaleString()}{' '}
                    characters
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClear}
                  disabled={verifyMutation.isPending || (!watchedAnswer && !result)}
                  className="gap-1.5"
                >
                  <Eraser className="h-4 w-4" aria-hidden="true" />
                  Clear
                </Button>

                <Button
                  type="submit"
                  size="lg"
                  disabled={verifyMutation.isPending || !selectedDocumentIsReady}
                  className="gap-2 sm:min-w-[168px]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {verifyMutation.isPending ? 'Verifying…' : 'Verify answer'}
                </Button>
              </div>
            </form>

            <section
              aria-labelledby="ask-questions-heading"
              className="mt-5 space-y-2.5 border-t border-border/70 pt-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="ask-questions-heading"
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Ask Questions
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    form.setValue('answer_text', ASK_QUESTIONS.join('\n'), {
                      shouldValidate: true,
                    })
                  }
                  className="rounded-md px-2 py-0.5 text-xs font-medium text-primary transition-colors hover:bg-primary-soft"
                >
                  Use all
                </button>
              </div>

              <div className="space-y-1.5">
                {ASK_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() =>
                      form.setValue('answer_text', question, {
                        shouldValidate: true,
                      })
                    }
                    className="block w-full rounded-lg border border-border bg-[#fafbfa] px-3 py-2 text-left text-xs leading-relaxed text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/50"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Right column: Verification results */}
        <Card className="min-w-0">
          <CardHeader className="pb-4">
            <CardTitle>Verification Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {verifyMutation.isPending && <VerificationPipeline mode="loading" />}

            {!verifyMutation.isPending && apiError && (
              <ErrorAlert
                title={
                  apiError.status === 409
                    ? 'Document not indexed yet'
                    : apiError.status === 429
                      ? 'Rate limit reached'
                      : apiError.status === 404
                        ? 'Document not found'
                        : apiError.status === 422
                          ? 'Validation error'
                          : apiError.status === 401
                            ? 'Session refreshed'
                            : 'Verification failed'
                }
                message={apiError.message}
                statusCode={apiError.status}
                retryLabel="Retry verification"
                onRetry={
                  lastSubmittedPayload
                    ? () => executeVerification(lastSubmittedPayload)
                    : undefined
                }
              />
            )}

            {!verifyMutation.isPending && !apiError && !result && (
              <EmptyState
                icon={ShieldCheck}
                title="Ready to verify"
                description="Select a reference document, paste an AI-generated answer on the left, and click Verify answer to inspect claim-level verdicts and evidence citations."
              />
            )}

            {!verifyMutation.isPending && result && (
              <div className="space-y-5">
                <VerificationSummary result={result} />

                <VerificationPipeline mode="complete" />

                {verifiedText && (
                  <HighlightedAnswer
                    answerText={verifiedText}
                    claims={result.claims}
                    activeClaimIndex={activeClaimIndex}
                    onSelectClaim={handleSelectClaim}
                  />
                )}

                <section aria-labelledby="claim-results-heading" className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2
                      id="claim-results-heading"
                      className="text-[15px] font-semibold text-foreground"
                    >
                      Claim Results ({result.claims.length})
                    </h2>
                    {lastSubmittedPayload && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => executeVerification(lastSubmittedPayload)}
                        className="gap-1.5 text-muted-foreground"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Re-run
                      </Button>
                    )}
                  </div>

                  {result.claims.length > 0 ? (
                    <div className="space-y-3">
                      {result.claims.map((claim) => (
                        <ClaimCard
                          key={claim.claim_index}
                          claim={claim}
                          totalClaims={result.total_claims || result.claims.length}
                          isHighlighted={activeClaimIndex === claim.claim_index}
                          onOpenMobileEvidence={(c) => setMobileEvidenceClaim(c)}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      compact
                      icon={ShieldCheck}
                      title="No verifiable claims extracted"
                      description="The answer did not contain factual claims that could be checked against the reference document."
                    />
                  )}
                </section>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Mobile bottom sheet for claim evidence (matches mobile reference layout) */}
      <Dialog
        open={Boolean(mobileEvidenceClaim)}
        onOpenChange={(open) => {
          if (!open) setMobileEvidenceClaim(null);
        }}
      >
        <SheetContent side="bottom" className="max-h-[82vh] overflow-hidden">
          <div className="flex justify-center pt-2.5 pb-1">
            <span
              className="h-1 w-10 rounded-full bg-slate-300"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-center justify-between border-b border-border px-4 pb-3">
            <div className="space-y-0.5">
              <DialogTitle className="text-[15px]">Evidence</DialogTitle>
              <DialogDescription className="text-xs">
                {mobileEvidenceClaim
                  ? `Claim ${mobileEvidenceClaim.claim_index + 1} citations`
                  : ''}
              </DialogDescription>
            </div>
            <SheetCloseButton label="Close evidence sheet" />
          </div>
          <div className="space-y-3 overflow-y-auto p-4 pb-6">
            {mobileEvidenceClaim && (
              <>
                <div className="space-y-1.5">
                  <ClaimVerdictBadge verdict={mobileEvidenceClaim.verdict} />
                  <p className="text-sm font-semibold text-foreground">
                    {mobileEvidenceClaim.claim_text}
                  </p>
                </div>
                {mobileEvidenceClaim.evidence.length > 0 ? (
                  mobileEvidenceClaim.evidence.map((ev) => (
                    <EvidenceCard
                      key={ev.chunk_id}
                      evidence={ev}
                      verdict={mobileEvidenceClaim.verdict}
                      claimOffsets={{
                        start: mobileEvidenceClaim.start_offset,
                        end: mobileEvidenceClaim.end_offset,
                      }}
                    />
                  ))
                ) : (
                  <p className="rounded-lg border border-dashed border-border p-4 text-xs text-muted-foreground">
                    No evidence passages were returned for this claim.
                  </p>
                )}
              </>
            )}
          </div>
        </SheetContent>
      </Dialog>
    </div>
  );
}
