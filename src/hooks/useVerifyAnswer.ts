import { useMutation } from '@tanstack/react-query';
import { verifyAnswer } from '@/api/verifications';
import type {
  VerificationRequest,
  VerificationResponse,
} from '@/types/verification';

export function useVerifyAnswer() {
  return useMutation<VerificationResponse, Error, VerificationRequest>({
    mutationFn: (payload) => verifyAnswer(payload),
    retry: false,
  });
}
