import { useNavigate, useParams } from 'react-router-dom';
import { topics } from '@/shared/utils/topics';
import type { TopicId } from '@/shared/types';
import { Card, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';

export function TopicPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const navigate = useNavigate();

  const topic = topics[topicId as TopicId];

  if (!topic) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Topic not found</p>
      </div>
    );
  }

  const hasAlgorithms = topic.algorithms.length > 0;
  const hasInfoPages = topic.infoPages && topic.infoPages.length > 0;
  const hasContent = hasAlgorithms || hasInfoPages;

  return (
    <div className="flex flex-col h-full p-6 overflow-hidden">
      <div className="mb-6 shrink-0">
        <h1 className="text-2xl font-bold mb-2">{topic.label}</h1>
        <p className="text-sm text-muted-foreground">{topic.description}</p>
      </div>

      {hasContent ? (
        <div className="flex-1 min-h-0 overflow-auto space-y-8">
          {hasInfoPages && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Learning Materials</h2>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                {topic.infoPages!.map((page) => (
                  <Card
                    key={page.id}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => navigate(page.path)}
                  >
                    <CardHeader>
                      <CardTitle className="text-base">{page.title}</CardTitle>
                      <CardDescription className="text-sm">{page.description}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {hasAlgorithms && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Available Algorithms</h2>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                {topic.algorithms.map((algo) => (
                  <Card
                    key={algo.id}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => navigate(algo.path)}
                  >
                    <CardHeader>
                      <CardTitle className="text-base">{algo.name}</CardTitle>
                      <CardDescription className="text-sm">{algo.description}</CardDescription>
                      <div className="flex gap-2 mt-2">
                        <span className="text-xs px-2 py-1 rounded bg-muted">
                          Time: {algo.complexity.time}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-muted">
                          Space: {algo.complexity.space}
                        </span>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-center flex-1">
          <p className="text-muted-foreground">No content available for this topic yet.</p>
        </div>
      )}
    </div>
  );
}
