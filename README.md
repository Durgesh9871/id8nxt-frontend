# GroundCheck AI — Frontend

Production-structured React + TypeScript + Vite frontend for **GroundCheck AI**, an AI answer-verification application backed by FastAPI.

## Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS** + accessible **Radix UI** primitives (shadcn/ui architecture)
- **React Router v7**
- **TanStack Query v5**
- **React Hook Form** + **Zod**
- **Lucide React** icons
- **Recharts** for verdict distribution visualization
- **Sonner** for accessible toast notifications

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables:

   ```bash
   cp .env.example .env
   ```

   Ensure `VITE_API_BASE_URL` points to your FastAPI server (default: `http://localhost:8000/api/v1`).

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Build for production:

   ```bash
   npm run build
   npm run preview
   ```

## Authentication & Guest Sessions

GroundCheck AI uses **HttpOnly guest-session cookies** managed by FastAPI. There is no login or signup UI.

- Every API request uses `credentials: "include"`.
- On startup, the app calls `GET /guest-sessions/current`.
- If the backend returns `401`, the app calls `POST /guest-sessions` to create a new guest session cookie.
- Tokens are never stored in `localStorage` or exposed to JavaScript.
- Non-idempotent requests (like `POST /verifications`) are **never** retried automatically; on error, users see a clear message and a manual Retry button.

## FastAPI Integration

| Feature | Endpoint | Status |
| --- | --- | --- |
| Current guest session | `GET /guest-sessions/current` | Connected |
| Create guest session | `POST /guest-sessions` | Connected |
| Verify answer | `POST /verifications` | Connected |
| List documents | `GET /documents` | Connected |
| Upload document | `POST /documents` | Connected |
| Get document | `GET /documents/{document_id}` | Connected |
| Retry document processing | `POST /documents/{document_id}/retry` | Connected |
| Delete document | `DELETE /documents/{document_id}` | Connected |
| Review history | `GET /verifications` | Connected |
| Verification detail | `GET /verifications/{verification_id}` | Connected |
| Overview statistics | `GET /verifications/stats` | Connected |
| Evaluation | UI scaffold | All metrics labeled “Not evaluated yet” |

## Project Structure

```text
src/
  api/          # Typed fetch client (with credentials) & endpoint adapters
  components/
    chat/
    common/     # Logo, VerdictBadge, EmptyState, ErrorAlert, SupportScoreRing
    documents/  # Processing details stepper
    history/
    layout/     # Collapsible Sidebar, TopHeader, Mobile drawer & bottom nav
    ui/         # Accessible UI primitives (Button, Card, Input, Dialog, etc.)
    verification/ # DocumentSelector, Pipeline, Summary, HighlightedAnswer, ClaimCard, EvidenceCard
  hooks/        # TanStack Query hooks
  pages/        # Overview, Verify Answer, Documents, History, Evaluation
  providers/    # QueryProvider, GuestSessionProvider, WorkspaceProvider
  schemas/      # Zod validation schemas
  types/        # Shared TypeScript types
  utils/        # Formatting, verdict styles, constants, cn helper
```
