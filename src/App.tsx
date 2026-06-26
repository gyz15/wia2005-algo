import { HashRouter, Routes, Route, useParams } from 'react-router-dom';
import { TooltipProvider } from '@/shared/components/ui/tooltip';
import { AppShell } from '@/shared/components/layout/AppShell';
import { LandingPage } from '@/routes/LandingPage';
import { TopicPage } from '@/routes/TopicPage';
import { SortingPage } from '@/features/sorting/SortingPage';
import { DPPage } from '@/features/dp/DPPage';
import { HashPage } from '@/features/hashing/HashPage';
import { GreedyPage } from '@/features/greedy/GreedyPage';
import { StringMatchingPage } from '@/features/string-matching/StringMatchingPage';
import { GraphPage } from '@/features/graphs/GraphPage';
import { SearchPage } from '@/features/searching/SearchPage';
import { SwarmPage } from '@/features/swarm/SwarmPage';
import { InfoPage } from '@/features/info/InfoPage';
import { contentMap, type ContentId } from '@/content';

export default function App() {
  return (
    <TooltipProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/sorting/:algoId" element={<SortingPage />} />
            <Route path="/dynamic-programming/:algoId" element={<DPPage />} />
            <Route path="/hashing/:algoId" element={<HashPage />} />
            <Route path="/string-matching/:algoId" element={<StringMatchingPage />} />
            <Route path="/greedy/:algoId" element={<GreedyPage />} />
            <Route path="/graphs/:algoId" element={<GraphPage />} />
            <Route path="/searching/:algoId" element={<SearchPage />} />
            <Route path="/swarm-intelligence/:algoId" element={<SwarmPage />} />
            <Route path="/:topicId" element={<TopicPage />} />
            <Route path="/:topicId/:contentId" element={<InfoPageWrapper />} />
          </Route>
        </Routes>
      </HashRouter>
    </TooltipProvider>
  );
}

function InfoPageWrapper() {
  const { contentId } = useParams<{ topicId: string; contentId: string }>();
  const content = contentMap[contentId as ContentId];

  if (!content) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Content not found</p>
      </div>
    );
  }

  return <InfoPage title={content.title} content={content.content} />;
}
