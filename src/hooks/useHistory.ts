import { useQuery } from '@tanstack/react-query';
import { getVerificationById, listVerificationHistory } from '@/api/history';
import type { HistoryQueryParams } from '@/types/history';

export const HISTORY_QUERY_KEY = ['verifications', 'history'] as const;

export function useVerificationHistory(params: HistoryQueryParams = {}) {
  return useQuery({
    queryKey: [...HISTORY_QUERY_KEY, params] as const,
    queryFn: () => listVerificationHistory(params),
    staleTime: 15_000,
  });
}

export function useVerificationDetail(verificationId: string | null) {
  return useQuery({
    queryKey: ['verifications', 'detail', verificationId] as const,
    queryFn: () => getVerificationById(verificationId!),
    enabled: Boolean(verificationId),
  });
}
