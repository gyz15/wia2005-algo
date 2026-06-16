import { NavLink } from 'react-router-dom';
import { topics } from '@/shared/utils/topics';
import { Button } from '@/shared/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';

const categoryKeys = Object.keys(topics);

interface TopNavProps {
  onToggleSidebar: () => void;
}

export function TopNav({ onToggleSidebar }: TopNavProps) {
  return (
    <header className="h-12 border-b border-border bg-sidebar flex items-center px-4 gap-2 shrink-0">
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onToggleSidebar}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </Button>
      <span className="font-semibold text-sm mr-4 whitespace-nowrap">AlgoViz</span>
      <nav className="flex items-center gap-1 overflow-x-auto text-xs">
        {categoryKeys.map((key) => (
          <NavLink
            key={key}
            to={topics[key as keyof typeof topics].algorithms[0]?.path ?? topics[key as keyof typeof topics].path}
            className={({ isActive }) =>
              `px-2 py-1 rounded-md whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`
            }
            title={topics[key as keyof typeof topics].description}
          >
            {topics[key as keyof typeof topics].label}
          </NavLink>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <Select
          value={''}
          onValueChange={(url: string) => {
            if (url) window.location.hash = url;
          }}
        >
          <SelectTrigger className="w-[160px] h-7 text-xs">
            <SelectValue placeholder="Jump to algorithm..." />
          </SelectTrigger>
          <SelectContent>
            {categoryKeys.map((key) =>
              topics[key as keyof typeof topics].algorithms.map((algo) => (
                <SelectItem key={algo.id} value={algo.path}>
                  {algo.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>
    </header>
  );
}
