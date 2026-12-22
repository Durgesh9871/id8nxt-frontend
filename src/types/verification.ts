export type ClaimVerdict =
  | 'SUPPORTED'
  | 'PARTIALLY_SUPPORTED'
  | 'UNSUPPORTED'
  | 'CONTRADICTED'
  | 'NOT_VERIFIABLE';

export type OverallVerdict =
  | 'SUPPORTED'
  | 'PARTIALLY_SUPPORTED'
  | 'NEEDS_REVIEW'
  | 'NO_CLAIMS';

export interface EvidenceItem {
  chunk_id: string;
  content: string;
  page_number: number | null;
  section_title: string | null;
  fused_score: number | null;
  reranker_score: number | null;
}

export interface ClaimResult {
  claim_index: number;
  claim_text: string;
  start_offset: number;
  end_offset: number;
  verdict: ClaimVerdict;
  explanation: string;
  confidence: number;
  evidence: EvidenceItem[];
}

export interface VerificationRequest {
  document_id: string;
  answer_text: string;
}

export interface VerificationResponse {
  verification_id: string;
  document_id: string;
  overall_verdict: OverallVerdict;
  support_score: number;
  total_claims: number;
  verdict_counts: Partial<Record<ClaimVerdict, number>>;
  claims: ClaimResult[];
  created_at?: string;
}
