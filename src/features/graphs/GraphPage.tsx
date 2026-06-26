import { AlgorithmPage } from '@/shared/components/AlgorithmPage';
import * as graphAlgos from './algos';
import { GraphVisualizer } from './components/GraphVisualizer';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const algoMap: Record<string, any> = {
  'bfs': graphAlgos.bfsModule,
  'dfs': graphAlgos.dfsModule,
  'topological-sort': graphAlgos.topologicalSortModule,
  'dijkstra': graphAlgos.dijkstraModule,
  'bellman-ford': graphAlgos.bellmanFordModule,
  'kruskal': graphAlgos.kruskalModule,
  'prim': graphAlgos.primModule,
  'floyd-warshall': graphAlgos.floydWarshallModule,
};

export function GraphPage() {
  return (
    <AlgorithmPage
      algoMap={algoMap}
      visualizer={<GraphVisualizer />}
    />
  );
}
