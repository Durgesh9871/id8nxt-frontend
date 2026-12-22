import { apiRequest } from './client';
import {
  historyListResponseSchema,
  verificationDetailSchema,
  verificationStatsSchema,
} from '@/schemas/history';
import { ApiError } from '@/types/api';
import type {
  HistoryListResponse,
  HistoryQueryParams,
  VerificationDetail,
  VerificationStats,
} from '@/types/history';

export async function listVerificationHistory(
  params: HistoryQueryParams,
): Promise<HistoryListResponse> {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.document_id) query.set('document_id', params.document_id);
  if (params.verdict) query.set('verdict', params.verdict);
  if (params.date_from) query.set('date_from', params.date_from);
  if (params.date_to) query.set('date_to', params.date_to);
  query.set('page', String(params.page));
  query.set('page_size', String(params.page_size));

  const raw = await apiRequest<unknown>(`/verifications?${query.toString()}`, {
    method: 'GET',
    retryOnUnauthorized: true,
  });

  const parsed = historyListResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError({
      message: 'Received an unexpected verification history format from the backend.',
      status: 200,
      code: 'PARSE_ERROR',
      detail: parsed.error.flatten(),
    });
  }

  return parsed.data as HistoryListResponse;
}

export async function getVerificationById(
  verificationId: string,
): Promise<VerificationDetail> {
  const raw = await apiRequest<unknown>(
    `/verifications/${encodeURIComponent(verificationId)}`,
    {
      method: 'GET',
      retryOnUnauthorized: true,
    },
  );

  const parsed = verificationDetailSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError({
      message: 'Received an unexpected verification detail format from the backend.',
      status: 200,
      code: 'PARSE_ERROR',
      detail: parsed.error.flatten(),
    });
  }

  return parsed.data as VerificationDetail;
}

export async function getVerificationStats(): Promise<VerificationStats> {
  const raw = await apiRequest<unknown>('/verifications/stats', {
    method: 'GET',
    retryOnUnauthorized: true,
  });

  const parsed = verificationStatsSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError({
      message: 'Received an unexpected verification statistics format from the backend.',
      status: 200,
      code: 'PARSE_ERROR',
      detail: parsed.error.flatten(),
    });
  }

  return parsed.data as VerificationStats;
}
