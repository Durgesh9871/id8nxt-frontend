import { useQuery } from '@tanstack/react-query';
import {
  getVerificationById,
  getVerificationStats,
  listVerificationHistory,
} from '@/api/history';
import type { HistoryQueryParams } from '@/types/history';

export const HISTORY_QUERY_KEY = ['verifications', 'history'] as const;
export const VERIFICATION_DETAIL_QUERY_KEY = ['verifications', 'detail'] as const;
export const VERIFICATION_STATS_QUERY_KEY = ['verifications', 'stats'] as const;

export function useVerificationHistory(params: HistoryQueryParams) {
  return useQuery({
    queryKey: [...HISTORY_QUERY_KEY, params] as const,
    queryFn: () => listVerificationHistory(params),
    staleTime: 15_000,
  });
}

export function useVerificationDetail(verificationId: string | null) {
  return useQuery({
    queryKey: [...VERIFICATION_DETAIL_QUERY_KEY, verificationId] as const,
    queryFn: () => getVerificationById(verificationId!),
    enabled: Boolean(verificationId),
    staleTime: 60_000,
  });
}

export function useVerificationStats() {
  return useQuery({
    queryKey: VERIFICATION_STATS_QUERY_KEY,
    queryFn: getVerificationStats,
    staleTime: 15_000,
  });
}
