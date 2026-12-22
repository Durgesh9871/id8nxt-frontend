import type { OverallVerdict, VerificationResponse } from './verification';

export interface HistoryItem {
  verification_id: string;
  document_id: string;
  document_title?: string;
  answer_preview: string;
  overall_verdict: OverallVerdict;
  support_score: number;
  total_claims: number;
  created_at: string;
  result?: VerificationResponse;
}

export interface HistoryQueryParams {
  search?: string;
  document_id?: string;
  verdict?: OverallVerdict;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}

export interface HistoryListResponse {
  items: HistoryItem[];
  total: number;
  page: number;
  page_size: number;
}
