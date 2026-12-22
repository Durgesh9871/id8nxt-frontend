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

export const documentItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  filename: z.string(),
  source: documentSourceSchema.default('uploaded'),
  file_type: documentFileTypeSchema.default('pdf'),
  status: documentStatusSchema.default('ready'),
  progress: z.number().nullable().optional(),
  chunk_count: z.number().nullable().optional(),
  page_count: z.number().nullable().optional(),
  file_size_bytes: z.number().nullable().optional(),
  error_message: z.string().nullable().optional(),
  is_default: z.boolean().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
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
    return 'File exceeds the maximum allowed size of 50 MB.';
  }
  return null;
}
