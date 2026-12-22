import { apiRequest } from './client';
import {
  backendDocumentListSchema,
  backendDocumentRetrySchema,
  backendDocumentSchema,
  backendDocumentUploadSchema,
} from '@/schemas/document';
import { ApiError } from '@/types/api';
import type {
  DocumentItem,
  DocumentListResponse,
  DocumentProcessingStatus,
  DocumentRetryResult,
  DocumentUploadResult,
} from '@/types/document';
import { z } from 'zod';

type BackendDocument = z.infer<typeof backendDocumentSchema>;

const STATUS_MAP: Record<BackendDocument['processing_status'], DocumentProcessingStatus> = {
  PENDING: 'uploading',
  PARSING: 'parsing',
  CHUNKING: 'chunking',
  EMBEDDING: 'embedding',
  INDEXING: 'indexing',
  INDEXED: 'ready',
  FAILED: 'failed',
};

function toDocumentItem(document: BackendDocument): DocumentItem {
  const filename = document.original_filename.toLowerCase();
  const isPdf = document.mime_type === 'application/pdf' || filename.endsWith('.pdf');
  return {
    id: document.id,
    title: document.name,
    filename: document.original_filename,
    source: document.visibility === 'SYSTEM' ? 'system' : 'uploaded',
    file_type: isPdf ? 'pdf' : 'txt',
    status: STATUS_MAP[document.processing_status],
    progress: null,
    chunk_count: document.chunk_count,
    page_count: document.page_count,
    file_size_bytes: document.file_size_bytes,
    error_message: document.processing_error,
    is_default: document.is_default,
    can_delete: document.can_delete,
    created_at: document.created_at,
    updated_at: document.updated_at,
  };
}

function parseFailure(message: string, detail: unknown): never {
  throw new ApiError({ message, status: 200, code: 'PARSE_ERROR', detail });
}

export async function listDocuments(): Promise<DocumentListResponse> {
  const raw = await apiRequest<unknown>('/documents', {
    method: 'GET',
    retryOnUnauthorized: true,
  });
  const parsed = backendDocumentListSchema.safeParse(raw);
  if (!parsed.success) {
    return parseFailure(
      'Received an unexpected document-list response from the backend.',
      parsed.error.flatten(),
    );
  }
  return {
    items: parsed.data.items.map(toDocumentItem),
    total: parsed.data.total,
  };
}

export async function getDocument(documentId: string): Promise<DocumentItem> {
  const raw = await apiRequest<unknown>(`/documents/${documentId}`, {
    method: 'GET',
    retryOnUnauthorized: true,
  });
  const parsed = backendDocumentSchema.safeParse(raw);
  if (!parsed.success) {
    return parseFailure(
      'Received an unexpected document response from the backend.',
      parsed.error.flatten(),
    );
  }
  return toDocumentItem(parsed.data);
}

export async function uploadDocument(file: File): Promise<DocumentUploadResult> {
  const formData = new FormData();
  formData.append('file', file);
  const raw = await apiRequest<unknown>('/documents', {
    method: 'POST',
    body: formData,
    retryOnUnauthorized: false,
    timeoutMs: 120_000,
  });
  const parsed = backendDocumentUploadSchema.safeParse(raw);
  if (!parsed.success) {
    return parseFailure(
      'Received an unexpected document-upload response from the backend.',
      parsed.error.flatten(),
    );
  }
  return {
    document: toDocumentItem(parsed.data.document),
    is_duplicate: parsed.data.is_duplicate,
    duplicate_reason: parsed.data.duplicate_reason,
  };
}

export async function retryDocumentProcessing(
  documentId: string,
): Promise<DocumentRetryResult> {
  const raw = await apiRequest<unknown>(`/documents/${documentId}/retry`, {
    method: 'POST',
    retryOnUnauthorized: false,
  });
  const parsed = backendDocumentRetrySchema.safeParse(raw);
  if (!parsed.success) {
    return parseFailure(
      'Received an unexpected document-retry response from the backend.',
      parsed.error.flatten(),
    );
  }
  return parsed.data;
}

export async function deleteDocument(documentId: string): Promise<void> {
  await apiRequest<void>(`/documents/${documentId}`, {
    method: 'DELETE',
    retryOnUnauthorized: false,
  });
}
