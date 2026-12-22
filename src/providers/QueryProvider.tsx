import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { ApiError } from '@/types/api';

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: (failureCount, error) => {
              if (error instanceof ApiError) {
                if (
                  error.status === 401 ||
                  error.status === 404 ||
                  error.status === 409 ||
                  error.status === 422 ||
                  error.status === 429
                ) {
                  return false;
                }
              }
              return failureCount < 1;
            },
          },
          mutations: {
            // Never automatically retry mutations (e.g. POST /verifications)
            retry: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
