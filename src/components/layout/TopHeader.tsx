import { FileText, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWorkspace } from '@/providers/WorkspaceProvider';
import { useGuestSession } from '@/providers/GuestSessionProvider';
import { BrandLogo } from '@/components/common/BrandLogo';
import { cn } from '@/utils/cn';

export function TopHeader() {
  const { setMobileNavOpen, selectedDocument, selectedDocumentId } =
    useWorkspace();
  const { status } = useGuestSession();

  const documentLabel = selectedDocument
    ? selectedDocument.title
    : selectedDocumentId
      ? `Document ${selectedDocumentId.slice(0, 8)}…`
      : 'No document selected';

  const documentStatusReady = selectedDocument
    ? selectedDocument.status === 'ready'
    : Boolean(selectedDocumentId);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/85 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-foreground/80 transition-colors hover:bg-muted md:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <Link to="/" className="md:hidden">
          <BrandLogo />
        </Link>

        <Link
          to="/documents"
          className="hidden min-w-0 items-center gap-2 rounded-lg border border-border bg-[#f9faf9] px-3 py-1.5 text-sm transition-colors hover:bg-muted/70 md:inline-flex"
          title="Current reference document"
        >
          <FileText
            className="h-4 w-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="truncate font-medium text-foreground max-w-[220px]">
            {documentLabel}
          </span>
          <span className="text-muted-foreground/60" aria-hidden="true">
            •
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium',
              documentStatusReady ? 'text-emerald-700' : 'text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                documentStatusReady ? 'bg-emerald-600' : 'bg-slate-400',
              )}
              aria-hidden="true"
            />
            {selectedDocument
              ? selectedDocument.status === 'ready'
                ? 'Ready'
                : selectedDocument.status
              : selectedDocumentId
                ? 'ID set'
                : 'Select'}
          </span>
        </Link>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <div
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium',
            status === 'active'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-800',
          )}
          aria-live="polite"
        >
          <span
            className={cn(
              'h-2 w-2 rounded-full',
              status === 'active' ? 'bg-emerald-600' : 'bg-amber-500',
            )}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">
            {status === 'active' ? 'Session active' : 'Connecting…'}
          </span>
          <span className="sr-only sm:hidden">
            {status === 'active' ? 'Session active' : 'Connecting'}
          </span>
        </div>
      </div>
    </header>
  );
}
