import { useAlgorithm } from '@/shared/stores';

export function AlgoHeader() {
  const activeAlgorithm = useAlgorithm((s) => s.activeAlgorithm);

  if (!activeAlgorithm?.meta) {
    return (
      <div className="h-10 border-b border-border bg-sidebar/50 flex items-center px-4 shrink-0">
        <span className="text-sm text-muted-foreground">Select an algorithm from the sidebar</span>
      </div>
    );
  }

  const { meta } = activeAlgorithm;

  return (
    <div className="h-10 border-b border-border bg-sidebar/50 flex items-center px-4 gap-4 shrink-0">
      <h2 className="text-sm font-semibold truncate">{meta.name}</h2>
      <span className="text-xs text-muted-foreground hidden sm:inline truncate">{meta.description}</span>
      <div className="ml-auto flex gap-3 text-xs text-muted-foreground shrink-0">
        <span>Time: {meta.complexity.time}</span>
        <span>Space: {meta.complexity.space}</span>
      </div>
    </div>
  );
}
