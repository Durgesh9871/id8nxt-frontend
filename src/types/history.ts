import type {
  ClaimResult,
  ClaimVerdict,
  OverallVerdict,
} from './verification';

export interface HistoryItem {
  verification_id: string;
  document_id: string;
  document_title?: string | null;
  answer_preview: string;
  overall_verdict: OverallVerdict;
  support_score: number;
  total_claims: number;
  created_at: string;
}

export interface HistoryQueryParams {
  search?: string;
  document_id?: string;
  verdict?: OverallVerdict;
  date_from?: string;
  date_to?: string;
  page: number;
  page_size: number;
}

export interface HistoryListResponse {
  items: HistoryItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface VerificationDetail {
  verification_id: string;
  document_id: string;
  document_title?: string | null;
  answer_text: string;
  overall_verdict: OverallVerdict;
  support_score: number;
  total_claims: number;
  verdict_counts: Partial<Record<ClaimVerdict, number>>;
  claims: ClaimResult[];
  created_at: string;
}

export interface VerificationStats {
  total_runs: number;
  total_claims: number;
  supported_claims: number;
  supported_claim_percentage: number;
  needs_review_runs: number;
  verdict_distribution: Record<OverallVerdict, number>;
}
