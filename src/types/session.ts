export interface GuestSession {
  session_id?: string;
  created_at?: string;
  expires_at?: string;
  status?: string;
}

export type SessionInitStatus =
  | 'initializing'
  | 'active'
  | 'error';
