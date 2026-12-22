import { apiRequest } from './client';
import { verificationResponseSchema } from '@/schemas/verification';
import { ApiError } from '@/types/api';
import type {
  VerificationRequest,
  VerificationResponse,
} from '@/types/verification';

/**
 * Submit an AI-generated answer for claim-by-claim verification against a document.
 * Non-idempotent: never retried automatically on 401 or failure.
 */
export async function verifyAnswer(
  payload: VerificationRequest,
): Promise<VerificationResponse> {
  const raw = await apiRequest<unknown>('/verifications', {
    method: 'POST',
    body: payload,
    retryOnUnauthorized: false,
    timeoutMs: 90_000,
  });

  const parsed = verificationResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError({
      message: 'Received an unexpected verification response format from the backend.',
      status: 200,
      code: 'PARSE_ERROR',
      detail: parsed.error.flatten(),
    });
  }

  return parsed.data as VerificationResponse;
}
