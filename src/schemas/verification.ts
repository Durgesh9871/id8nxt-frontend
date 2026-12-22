import { z } from 'zod';
import { MAX_ANSWER_LENGTH } from '@/utils/constants';

export const claimVerdictSchema = z.enum([
  'SUPPORTED',
  'PARTIALLY_SUPPORTED',
  'UNSUPPORTED',
  'CONTRADICTED',
  'NOT_VERIFIABLE',
]);

export const overallVerdictSchema = z.enum([
  'SUPPORTED',
  'PARTIALLY_SUPPORTED',
  'NEEDS_REVIEW',
  'NO_CLAIMS',
]);

export const evidenceItemSchema = z.object({
  chunk_id: z.string(),
  content: z.string(),
  page_number: z.number().nullable().optional().default(null),
  section_title: z.string().nullable().optional().default(null),
  fused_score: z.number().nullable().optional().default(null),
  reranker_score: z.number().nullable().optional().default(null),
});

export const claimResultSchema = z.object({
  claim_index: z.number(),
  claim_text: z.string(),
  start_offset: z.number(),
  end_offset: z.number(),
  verdict: claimVerdictSchema,
  explanation: z.string().default(''),
  confidence: z.number().default(0),
  evidence: z.array(evidenceItemSchema).default([]),
});

export const verificationResponseSchema = z.object({
  verification_id: z.string(),
  document_id: z.string(),
  overall_verdict: overallVerdictSchema,
  support_score: z.number(),
  total_claims: z.number(),
  verdict_counts: z.record(z.string(), z.number()).default({}),
  claims: z.array(claimResultSchema).default([]),
  created_at: z.string().optional(),
});

export const verifyAnswerFormSchema = z.object({
  document_id: z
    .string()
    .trim()
    .min(1, 'Select a reference document or enter a valid document UUID.')
    .uuid('Document ID must be a valid UUID.'),
  answer_text: z
    .string()
    .trim()
    .min(10, 'Enter at least 10 characters of an AI answer to verify.')
    .max(
      MAX_ANSWER_LENGTH,
      `Answer exceeds the maximum length of ${MAX_ANSWER_LENGTH.toLocaleString()} characters.`,
    ),
});

export type VerifyAnswerFormValues = z.infer<typeof verifyAnswerFormSchema>;
