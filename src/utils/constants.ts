const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '')
  .trim()
  .replace(/\/+$/, '');

if (!rawBaseUrl) {
  throw new Error('VITE_API_BASE_URL is not configured.');
}

export const API_BASE_URL = rawBaseUrl;

export const MAX_ANSWER_LENGTH = 8000;
export const RECOMMENDED_ANSWER_LENGTH = 4000;
export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // Must match FastAPI.
export const ALLOWED_UPLOAD_EXTENSIONS = ['.pdf', '.txt'] as const;
export const ALLOWED_UPLOAD_MIME_TYPES = [
  'application/pdf',
  'text/plain',
] as const;
export const REQUEST_TIMEOUT_MS = 45_000;
export const SESSION_TIMEOUT_MS = 15_000;
