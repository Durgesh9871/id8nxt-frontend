import { apiRequest } from './client';
import type { GuestSession } from '@/types/session';
import { SESSION_TIMEOUT_MS } from '@/utils/constants';

export async function getCurrentGuestSession(): Promise<GuestSession> {
  return apiRequest<GuestSession>('/guest-sessions/current', {
    method: 'GET',
    timeoutMs: SESSION_TIMEOUT_MS,
    skipSessionRecovery: true,
  });
}

export async function createGuestSession(): Promise<GuestSession> {
  return apiRequest<GuestSession>('/guest-sessions', {
    method: 'POST',
    timeoutMs: SESSION_TIMEOUT_MS,
    skipSessionRecovery: true,
  });
}
