import { HashRouter, Routes, Route } from 'react-router-dom';
import { TooltipProvider } from '@/shared/components/ui/tooltip';
import { AppShell } from '@/shared/components/layout/AppShell';
import { LandingPage } from '@/routes/LandingPage';
import { SortingPage } from '@/features/sorting/SortingPage';

export default function App() {
  return (
    <TooltipProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/sorting/:algoId" element={<SortingPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </TooltipProvider>
  );
}
