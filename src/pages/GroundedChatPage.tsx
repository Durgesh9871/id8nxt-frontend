import { useState } from 'react';
import {
  Send,
  Trash2,
  MessageSquareText,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { EmptyState } from '@/components/common/EmptyState';
import { EndpointPendingBanner } from '@/components/common/EndpointPendingBanner';
import { DocumentSelector } from '@/components/verification/DocumentSelector';
import { EvidenceCard } from '@/components/verification/EvidenceCard';
import { useDocuments } from '@/hooks/useDocuments';
import { useWorkspace } from '@/providers/WorkspaceProvider';
import { sendChatMessage } from '@/api/chat';
import { ApiError } from '@/types/api';
import type { ChatMessage } from '@/types/chat';
import { cn } from '@/utils/cn';
import { isValidUuid } from '@/utils/format';

const SUGGESTED_QUESTIONS = [
  'How long is personal data retained after account deletion?',
  'Do you share personal information with third-party advertisers?',
  'What rights do users have to request data deletion?',
];

export function GroundedChatPage() {
  const { data: docData, isLoading: docsLoading, error: docsError } = useDocuments();
  const documents = docData?.items ?? [];
  const { selectedDocumentId, setSelectedDocument, setSelectedDocumentId } =
    useWorkspace();

  const [documentId, setDocumentId] = useState(selectedDocumentId);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [endpointMissing, setEndpointMissing] = useState(true);

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text) return;
    if (!isValidUuid(documentId)) {
      setChatError('Please select a valid reference document UUID before sending a message.');
      return;
    }

    setChatError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
      status: 'complete',
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const response = await sendChatMessage({
        document_id: documentId.trim(),
        message: text,
        conversation_id: conversationId,
      });
      setEndpointMissing(false);
      setConversationId(response.conversation_id);
      setMessages((prev) => [...prev, response.message]);
    } catch (error) {
      if (error instanceof ApiError && error.isEndpointMissing) {
        setEndpointMissing(true);
      }
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to send message to the grounded chat endpoint.';
      setChatError(message);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: message,
          created_at: new Date().toISOString(),
          status: 'error',
          error_message: message,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setConversationId(undefined);
    setChatError(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Grounded Chat
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ask questions answered strictly from your selected reference document
            with cited passages.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClear}
          disabled={messages.length === 0 || isSending}
          className="gap-1.5 self-start"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Clear conversation
        </Button>
      </div>

      {endpointMissing && (
        <EndpointPendingBanner
          title="Backend endpoint pending"
          endpoint="POST /chat"
          description="Grounded chat requires the FastAPI chat endpoint. This UI does not perform independent browser-side RAG or generate simulated assistant answers."
        />
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[290px_minmax(0,1fr)] lg:items-start">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Conversation Context</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <DocumentSelector
              id="chat-document-selector"
              documents={documents}
              isLoading={docsLoading}
              error={docsError}
              value={documentId}
              onChange={(nextId, doc) => {
                setDocumentId(nextId);
                if (doc) setSelectedDocument(doc);
                else setSelectedDocumentId(nextId);
              }}
            />

            <div className="space-y-2 border-t border-border/70 pt-3">
              <p className="text-xs font-medium text-muted-foreground">
                Suggested questions
              </p>
              <div className="flex flex-col gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isSending}
                    onClick={() => void handleSend(q)}
                    className="flex items-start gap-2 rounded-lg border border-border bg-[#fafbfa] px-3 py-2 text-left text-xs leading-snug text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/50 disabled:opacity-50"
                  >
                    <Sparkles
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{q}</span>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex min-h-[540px] flex-col">
          <CardHeader className="border-b border-border/70 pb-3">
            <CardTitle className="text-sm">Messages</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
            <div className="flex-1 space-y-4 overflow-y-auto scrollbar-thin">
              {messages.length === 0 ? (
                <EmptyState
                  icon={MessageSquareText}
                  title="Start a grounded conversation"
                  description="Select a document and ask a question. Answers and inline evidence citations will be requested exclusively from the FastAPI backend."
                  className="h-full min-h-[280px]"
                />
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex flex-col gap-2',
                      msg.role === 'user' ? 'items-end' : 'items-start',
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-[0_1px_2px_rgba(16,24,40,0.03)]',
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : msg.status === 'error'
                            ? 'border border-red-200 bg-red-50 text-red-900'
                            : 'border border-border bg-[#f9faf9] text-foreground',
                      )}
                    >
                      {msg.status === 'error' && (
                        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-red-700">
                          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Request failed
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      {msg.status === 'streaming' && (
                        <span
                          className="ml-1 inline-block h-3.5 w-1.5 animate-pulse-subtle bg-primary align-middle"
                          aria-label="Streaming response"
                        />
                      )}
                    </div>

                    {msg.role === 'assistant' &&
                      msg.citations &&
                      msg.citations.length > 0 && (
                        <div className="w-full max-w-[90%] space-y-2 pt-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Citations ({msg.citations.length})
                          </p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {msg.citations.map((ev) => (
                              <EvidenceCard key={ev.chunk_id} evidence={ev} />
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                ))
              )}

              {isSending && (
                <div
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-[#f9faf9] px-3.5 py-2.5 text-xs text-muted-foreground"
                  role="status"
                >
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden="true" />
                  Waiting for grounded response from backend…
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-border/70 pt-3">
              {chatError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {chatError}
                </p>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSend();
                }}
                className="flex flex-col gap-2 sm:flex-row sm:items-end"
              >
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder="Ask a question about the selected document… (Shift+Enter for new line)"
                  aria-label="Message"
                  rows={2}
                  className="min-h-[56px] flex-1 resize-none"
                />
                <Button
                  type="submit"
                  size="lg"
                  disabled={!input.trim() || isSending}
                  className="gap-2 sm:h-[56px]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
