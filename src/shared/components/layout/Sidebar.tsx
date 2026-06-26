import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { topics } from '@/shared/utils/topics';
import { Button } from '@/shared/components/ui/button';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/components/ui/collapsible';
import { cn } from '@/lib/utils';

interface SidebarProps {
  open: boolean;
}

export function Sidebar({ open }: SidebarProps) {
  const [openTopics, setOpenTopics] = useState<Set<string>>(new Set(['complexity', 'sorting']));

  const toggleTopic = (id: string) => {
    setOpenTopics((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <aside
      className={cn(
        'border-r border-border bg-sidebar h-full flex flex-col shrink-0 transition-all duration-200',
        open ? 'w-64' : 'w-0 border-r-0 overflow-hidden'
      )}
    >
      <ScrollArea className="flex-1 min-h-0">
        <nav className="p-2">
          {Object.values(topics).map((topic) => (
            <Collapsible
              key={topic.id}
              open={openTopics.has(topic.id)}
              onOpenChange={() => toggleTopic(topic.id)}
            >
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-sm font-medium mb-1"
                >
                  <span className="mr-2 text-xs">{openTopics.has(topic.id) ? '▾' : '▸'}</span>
                  {topic.label}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="ml-6 space-y-0.5 mb-2">
                  {topic.infoPages?.map((page) => (
                    <NavLink
                      key={page.id}
                      to={page.path}
                      className={({ isActive }) =>
                        cn(
                          'block px-3 py-1.5 text-sm rounded-md transition-colors',
                          isActive
                            ? 'bg-primary/10 text-primary font-medium'
                            : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                        )
                      }
                    >
                      {page.title}
                    </NavLink>
                  ))}
                  {topic.algorithms.map((algo) => (
                    <NavLink
                      key={algo.id}
                      to={algo.path}
                      className={({ isActive }) =>
                        cn(
                          'block px-3 py-1.5 text-sm rounded-md transition-colors',
                          isActive
                            ? 'bg-primary/10 text-primary font-medium'
                            : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                        )
                      }
                    >
                      {algo.name}
                    </NavLink>
                  ))}
                  {!topic.infoPages?.length && topic.algorithms.length === 0 && (
                    <>
                      {Array.from({ length: 5 }, (_, i) => (
                        <span
                          key={i}
                          className="block px-3 py-1.5 text-xs text-muted-foreground/50 italic"
                        >
                          Placeholder {i + 1}
                        </span>
                      ))}
                    </>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </nav>
      </ScrollArea>
    </aside>
  );
}
