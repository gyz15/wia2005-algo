import { Navigate } from 'react-router-dom';
import { topics } from '@/shared/utils/topics';

export function LandingPage() {
  const firstTopic = Object.values(topics).find((t) => t.algorithms.length > 0);
  if (firstTopic) {
    return <Navigate to={firstTopic.path} replace />;
  }

  return <Navigate to="/sorting" replace />;
}
