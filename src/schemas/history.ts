import { z } from 'zod';
import { claimResultSchema, overallVerdictSchema } from './verification';

export const historyItemSchema = z.object({
  verification_id: z.string(),
  document_id: z.string(),
  document_title: z.string().nullable().optional().default(null),
  answer_preview: z.string(),
  overall_verdict: overallVerdictSchema,
  support_score: z.number(),
  total_claims: z.number(),
  created_at: z.string(),
});

export const historyListResponseSchema = z.object({
  items: z.array(historyItemSchema),
  total: z.number(),
  page: z.number(),
  page_size: z.number(),
});

export const verificationDetailSchema = z.object({
  verification_id: z.string(),
  document_id: z.string(),
  document_title: z.string().nullable().optional().default(null),
  answer_text: z.string(),
  overall_verdict: overallVerdictSchema,
  support_score: z.number(),
  total_claims: z.number(),
  verdict_counts: z.record(z.string(), z.number()).default({}),
  claims: z.array(claimResultSchema).default([]),
  created_at: z.string(),
});

export const verdictDistributionSchema = z.object({
  SUPPORTED: z.number().default(0),
  PARTIALLY_SUPPORTED: z.number().default(0),
  NEEDS_REVIEW: z.number().default(0),
  NO_CLAIMS: z.number().default(0),
});

export const verificationStatsSchema = z.object({
  total_runs: z.number(),
  total_claims: z.number(),
  supported_claims: z.number(),
  supported_claim_percentage: z.number(),
  needs_review_runs: z.number(),
  verdict_distribution: verdictDistributionSchema,
});
