import { Navigate } from 'react-router-dom';
import { topics } from '@/shared/utils/topics';
import { Card, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';

export function LandingPage() {
  // Redirect to first available algorithm
  const firstTopic = Object.values(topics).find((t) => t.algorithms.length > 0);
  if (firstTopic) {
    return <Navigate to={firstTopic.algorithms[0].path} replace />;
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      <h1 className="text-3xl font-bold mb-2">AlgoViz</h1>
      <p className="text-muted-foreground mb-8">Algorithm Design & Analysis — Interactive Visualizations</p>
      <div className="grid grid-cols-3 gap-4 max-w-3xl">
        {Object.values(topics).map((topic) => (
          <Card key={topic.id} className="cursor-pointer hover:bg-accent/50 transition-colors">
            <CardHeader>
              <CardTitle className="text-sm">{topic.label}</CardTitle>
              <CardDescription className="text-xs">{topic.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
