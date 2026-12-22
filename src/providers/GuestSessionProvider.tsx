import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ShieldCheck, AlertCircle, RotateCcw, Loader2 } from 'lucide-react';
import {
  createGuestSession,
  getCurrentGuestSession,
} from '@/api/guestSessions';
import { ApiError } from '@/types/api';
import type { SessionInitStatus } from '@/types/session';
import { Button } from '@/components/ui/button';
import { API_BASE_URL } from '@/utils/constants';

interface GuestSessionContextValue {
  status: SessionInitStatus;
  errorMessage: string | null;
  retryInit: () => void;
}

const GuestSessionContext = createContext<GuestSessionContextValue | null>(null);

export function useGuestSession(): GuestSessionContextValue {
  const ctx = useContext(GuestSessionContext);
  if (!ctx) {
    throw new Error('useGuestSession must be used inside GuestSessionProvider');
  }
  return ctx;
}

export function GuestSessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionInitStatus>('initializing');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const initializeSession = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setStatus('initializing');
    setErrorMessage(null);

    try {
      await getCurrentGuestSession();
      setStatus('active');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        try {
          await createGuestSession();
          setStatus('active');
        } catch (createError) {
          setStatus('error');
          setErrorMessage(
            createError instanceof ApiError
              ? createError.message
              : 'Could not create a guest session.',
          );
        }
      } else {
        setStatus('error');
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : 'Unable to initialize your GroundCheck AI session.',
        );
      }
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    void initializeSession();
  }, [initializeSession]);

  const value = useMemo<GuestSessionContextValue>(
    () => ({
      status,
      errorMessage,
      retryInit: () => {
        void initializeSession();
      },
    }),
    [status, errorMessage, initializeSession],
  );

  if (status === 'initializing') {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center bg-[#f6f7f6] px-4"
        role="status"
        aria-live="polite"
      >
        <div className="surface-card flex w-full max-w-sm flex-col items-center gap-4 px-8 py-9 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="text-base font-semibold text-foreground">
              GroundCheck AI
            </h1>
            <p className="text-sm text-muted-foreground">
              Initializing your workspace session…
            </p>
          </div>
          <Loader2
            className="h-5 w-5 animate-spin text-primary"
            aria-hidden="true"
          />
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center bg-[#f6f7f6] px-4"
        role="alert"
      >
        <div className="surface-card flex w-full max-w-md flex-col items-center gap-5 px-8 py-9 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 border border-red-200">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-base font-semibold text-foreground">
              Unable to connect to GroundCheck AI
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {errorMessage ||
                'Guest session initialization failed. Please make sure the FastAPI backend is reachable.'}
            </p>
          </div>
          <div className="w-full rounded-lg border border-border bg-muted/60 px-3 py-2 text-left text-xs text-muted-foreground">
            <span className="font-medium text-foreground">API endpoint: </span>
            <code className="break-all font-mono">{API_BASE_URL}</code>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={value.retryInit} className="gap-2">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retry connection
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <GuestSessionContext.Provider value={value}>
      {children}
    </GuestSessionContext.Provider>
  );
}
