export type DocumentSourceType = 'system' | 'uploaded';

export type DocumentProcessingStatus =
  | 'uploading'
  | 'parsing'
  | 'chunking'
  | 'embedding'
  | 'indexing'
  | 'ready'
  | 'failed';

export type DocumentFileType = 'pdf' | 'txt';

export interface DocumentItem {
  id: string;
  title: string;
  filename: string;
  source: DocumentSourceType;
  file_type: DocumentFileType;
  status: DocumentProcessingStatus;
  progress?: number | null;
  chunk_count?: number | null;
  page_count?: number | null;
  file_size_bytes?: number | null;
  error_message?: string | null;
  is_default?: boolean;
  can_delete?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface DocumentListResponse {
  items: DocumentItem[];
  total: number;
}

export interface DocumentUploadResult {
  document: DocumentItem;
  is_duplicate: boolean;
  duplicate_reason: 'FILE_CHECKSUM' | 'TEXT_CHECKSUM' | null;
}

export interface DocumentRetryResult {
  document_id: string;
  processing_status: string;
}
