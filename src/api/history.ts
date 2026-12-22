import { apiRequest } from './client';
import type { HistoryListResponse, HistoryQueryParams } from '@/types/history';
import type { VerificationResponse } from '@/types/verification';

export async function listVerificationHistory(
  params: HistoryQueryParams = {},
): Promise<HistoryListResponse> {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.document_id) query.set('document_id', params.document_id);
  if (params.verdict) query.set('verdict', params.verdict);
  if (params.date_from) query.set('date_from', params.date_from);
  if (params.date_to) query.set('date_to', params.date_to);
  if (params.page) query.set('page', String(params.page));
  if (params.page_size) query.set('page_size', String(params.page_size));

  const qs = query.toString();
  const path = qs ? `/verifications?${qs}` : '/verifications';

  return apiRequest<HistoryListResponse>(path, {
    method: 'GET',
    retryOnUnauthorized: true,
  });
}

export async function getVerificationById(
  verificationId: string,
): Promise<VerificationResponse> {
  return apiRequest<VerificationResponse>(`/verifications/${verificationId}`, {
    method: 'GET',
    retryOnUnauthorized: true,
  });
}
