import { apiRequest } from './client';
import { documentItemSchema } from '@/schemas/document';
import type { DocumentItem, DocumentListResponse } from '@/types/document';
import { z } from 'zod';

const documentListSchema = z.union([
  z.array(documentItemSchema),
  z.object({
    items: z.array(documentItemSchema),
    total: z.number().optional(),
  }),
]);

export async function listDocuments(): Promise<DocumentListResponse> {
  const raw = await apiRequest<unknown>('/documents', {
    method: 'GET',
    retryOnUnauthorized: true,
  });

  const parsed = documentListSchema.safeParse(raw);
  if (!parsed.success) {
    return { items: [], total: 0 };
  }

  if (Array.isArray(parsed.data)) {
    return { items: parsed.data as DocumentItem[], total: parsed.data.length };
  }

  return {
    items: parsed.data.items as DocumentItem[],
    total: parsed.data.total ?? parsed.data.items.length,
  };
}

export async function uploadDocument(file: File): Promise<DocumentItem> {
  const formData = new FormData();
  formData.append('file', file);

  const raw = await apiRequest<unknown>('/documents', {
    method: 'POST',
    body: formData,
    retryOnUnauthorized: false,
    timeoutMs: 120_000,
  });

  return documentItemSchema.parse(raw) as DocumentItem;
}

export async function retryDocumentProcessing(
  documentId: string,
): Promise<DocumentItem> {
  const raw = await apiRequest<unknown>(`/documents/${documentId}/retry`, {
    method: 'POST',
    retryOnUnauthorized: false,
  });

  return documentItemSchema.parse(raw) as DocumentItem;
}

export async function deleteDocument(documentId: string): Promise<void> {
  await apiRequest<void>(`/documents/${documentId}`, {
    method: 'DELETE',
    retryOnUnauthorized: false,
  });
}
