import { Menu } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { topics } from '@/shared/utils/topics';
import { Button } from '@/shared/components/ui/button';

interface AlgoHeaderProps {
  onToggleSidebar: () => void;
}

export function AlgoHeader({ onToggleSidebar }: AlgoHeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const segments = location.pathname.split('/').filter(Boolean);

  const breadcrumbs: { label: string; path: string }[] = [];
  let currentPath = '';

  for (const segment of segments) {
    currentPath += `/${segment}`;
    const topic = Object.values(topics).find((t) => t.id === segment);
    if (topic) {
      breadcrumbs.push({ label: topic.label, path: topic.path });
    } else {
      const algo = Object.values(topics)
        .flatMap((t) => t.algorithms)
        .find((a) => a.id === segment);
      if (algo) {
        breadcrumbs.push({ label: algo.name, path: algo.path });
      } else {
        breadcrumbs.push({ label: segment, path: currentPath });
      }
    }
  }

  return (
    <div className="h-10 border-b border-border bg-sidebar/50 flex items-center px-4 gap-4 shrink-0">
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onToggleSidebar}>
        <Menu className="h-4 w-4" />
      </Button>
      {breadcrumbs.length > 0 ? (
        <div className="flex items-center gap-2 text-sm">
          {breadcrumbs.map((crumb, i) => (
            <span key={crumb.path} className="flex items-center gap-2">
              {i > 0 && <span className="text-muted-foreground">/</span>}
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-sm"
                onClick={() => navigate(crumb.path)}
              >
                {crumb.label}
              </Button>
            </span>
          ))}
        </div>
      ) : (
        <span className="text-sm text-muted-foreground">Select an algorithm from the sidebar</span>
      )}
    </div>
  );
}
