import { useMutation, useQueryClient } from '@tanstack/react-query';
import { verifyAnswer } from '@/api/verifications';
import {
  HISTORY_QUERY_KEY,
  VERIFICATION_STATS_QUERY_KEY,
} from '@/hooks/useHistory';
import type {
  VerificationRequest,
  VerificationResponse,
} from '@/types/verification';

export function useVerifyAnswer() {
  const queryClient = useQueryClient();

  return useMutation<VerificationResponse, Error, VerificationRequest>({
    mutationFn: (payload) => verifyAnswer(payload),
    retry: false,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: HISTORY_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: VERIFICATION_STATS_QUERY_KEY,
      });
    },
  });
}
