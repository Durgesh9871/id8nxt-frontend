import type { EvidenceItem } from './verification';

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  citations?: EvidenceItem[];
  created_at: string;
  status?: 'sending' | 'streaming' | 'complete' | 'error';
  error_message?: string;
}

export interface ChatRequest {
  document_id: string;
  message: string;
  conversation_id?: string;
}

export interface ChatResponse {
  conversation_id: string;
  message: ChatMessage;
}
