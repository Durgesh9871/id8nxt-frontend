import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { QueryProvider } from '@/providers/QueryProvider';
import { GuestSessionProvider } from '@/providers/GuestSessionProvider';
import { WorkspaceProvider } from '@/providers/WorkspaceProvider';
import { AppShell } from '@/components/layout/AppShell';
import { OverviewPage } from '@/pages/OverviewPage';
import { VerifyAnswerPage } from '@/pages/VerifyAnswerPage';
import { GroundedChatPage } from '@/pages/GroundedChatPage';
import { DocumentsPage } from '@/pages/DocumentsPage';
import { ReviewHistoryPage } from '@/pages/ReviewHistoryPage';
import { EvaluationPage } from '@/pages/EvaluationPage';

export function App() {
  return (
    <QueryProvider>
      <GuestSessionProvider>
        <WorkspaceProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<OverviewPage />} />
                <Route path="/verify" element={<VerifyAnswerPage />} />
                <Route path="/chat" element={<GroundedChatPage />} />
                <Route path="/documents" element={<DocumentsPage />} />
                <Route path="/history" element={<ReviewHistoryPage />} />
                <Route path="/evaluation" element={<EvaluationPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
          <Toaster position="top-right" richColors closeButton />
        </WorkspaceProvider>
      </GuestSessionProvider>
    </QueryProvider>
  );
}

export default App;
