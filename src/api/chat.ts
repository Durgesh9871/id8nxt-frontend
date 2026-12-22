import { apiRequest } from './client';
import type { ChatRequest, ChatResponse } from '@/types/chat';

export async function sendChatMessage(
  payload: ChatRequest,
): Promise<ChatResponse> {
  return apiRequest<ChatResponse>('/chat', {
    method: 'POST',
    body: payload,
    retryOnUnauthorized: false,
    timeoutMs: 90_000,
  });
}
