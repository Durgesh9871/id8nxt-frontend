import { z } from 'zod';
import {
  ALLOWED_UPLOAD_EXTENSIONS,
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_SIZE_BYTES,
} from '@/utils/constants';

export const documentSourceSchema = z.enum(['system', 'uploaded']);

export const documentStatusSchema = z.enum([
  'uploading',
  'parsing',
  'chunking',
  'embedding',
  'indexing',
  'ready',
  'failed',
]);

export const documentFileTypeSchema = z.enum(['pdf', 'txt']);

export const backendDocumentSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  original_filename: z.string(),
  mime_type: z.string(),
  file_size_bytes: z.number(),
  source_type: z.string(),
  visibility: z.enum(['SYSTEM', 'PRIVATE']),
  processing_status: z.enum([
    'PENDING',
    'PARSING',
    'CHUNKING',
    'EMBEDDING',
    'INDEXING',
    'INDEXED',
    'FAILED',
  ]),
  processing_error: z.string().nullable(),
  page_count: z.number().nullable(),
  chunk_count: z.number(),
  is_default: z.boolean(),
  can_delete: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const backendDocumentListSchema = z.object({
  items: z.array(backendDocumentSchema),
  total: z.number(),
});

export const backendDocumentUploadSchema = z.object({
  document: backendDocumentSchema,
  is_duplicate: z.boolean(),
  duplicate_reason: z.enum(['FILE_CHECKSUM', 'TEXT_CHECKSUM']).nullable(),
});

export const backendDocumentRetrySchema = z.object({
  document_id: z.string().uuid(),
  processing_status: z.string(),
});

export function validateUploadFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_UPLOAD_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext),
  );
  const hasAllowedMime =
    !file.type ||
    ALLOWED_UPLOAD_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_UPLOAD_MIME_TYPES)[number],
    );

  if (!hasAllowedExt || !hasAllowedMime) {
    return 'Unsupported file format. Please upload a PDF (.pdf) or plain text (.txt) file.';
  }
  if (file.size === 0) {
    return 'The selected file is empty.';
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return 'File exceeds the maximum allowed size of 10 MB.';
  }
  return null;
}
