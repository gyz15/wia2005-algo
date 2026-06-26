import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Settings, CircleUser } from 'lucide-react';
import { topics } from '@/shared/utils/topics';
import { Button } from '@/shared/components/ui/button';
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/shared/components/ui/command';

export function TopNav() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleSelect = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const allAlgorithms = Object.values(topics).flatMap((topic) =>
    topic.algorithms.map((algo) => ({ ...algo, topicLabel: topic.label }))
  );

  return (
    <header className="h-12 w-full border-b border-border bg-sidebar flex items-center px-4 gap-4 shrink-0">
      <div className="leading-tight shrink-0">
        <h1 className="text-sm font-semibold tracking-tight">AlgoViz</h1>
        <p className="text-[10px] text-muted-foreground">Algorithm Design & Analysis</p>
      </div>

      <div className="flex-1 max-w-md mx-auto">
        <Button
          variant="outline"
          className="w-full justify-start text-muted-foreground h-8 px-3"
          onClick={() => setOpen(true)}
        >
          <Search className="mr-2 h-4 w-4" />
          <span className="text-sm">Search topics and algorithms...</span>
          <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <CircleUser className="h-4 w-4" />
        </Button>
      </div>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search topics and algorithms..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Topics">
            {Object.values(topics).map((topic) => (
              <CommandItem
                key={topic.id}
                value={topic.label}
                onSelect={() => handleSelect(topic.path)}
              >
                <span>{topic.label}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {topic.algorithms.length} algos
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          {allAlgorithms.length > 0 && (
            <CommandGroup heading="Algorithms">
              {allAlgorithms.map((algo) => (
                <CommandItem
                  key={algo.id}
                  value={algo.name}
                  onSelect={() => handleSelect(algo.path)}
                >
                  <span>{algo.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {algo.topicLabel}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </header>
  );
}
