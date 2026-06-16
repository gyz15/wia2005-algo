const isDark = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-color-scheme: dark)').matches
  : false;

export function getCanvasTheme() {
  if (isDark) {
    return {
      barDefault: '#475569',
      barCompare: '#f59e0b',
      barSwap: '#22c55e',
      barSorted: '#3b82f6',
      barPivot: '#8b5cf6',
      text: '#e2e8f0',
      background: '#0f172a',
      grid: '#1e293b',
    };
  }
  return {
    barDefault: '#94a3b8',
    barCompare: '#f59e0b',
    barSwap: '#22c55e',
    barSorted: '#3b82f6',
    barPivot: '#8b5cf6',
    text: '#1e293b',
    background: '#ffffff',
    grid: '#e2e8f0',
  };
}
