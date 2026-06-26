import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';
import type { GraphInput, GraphState } from './bfs';

const defaultGraph: GraphInput = {
  nodes: [
    { id: 'A', x: 0.15, y: 0.3 },
    { id: 'B', x: 0.4, y: 0.15 },
    { id: 'C', x: 0.4, y: 0.55 },
    { id: 'D', x: 0.65, y: 0.15 },
    { id: 'E', x: 0.65, y: 0.55 },
    { id: 'F', x: 0.85, y: 0.35 },
  ],
  edges: [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'D', weight: 5 },
    { from: 'C', to: 'E', weight: 3 },
    { from: 'D', to: 'F', weight: 2 },
    { from: 'E', to: 'F', weight: 6 },
    { from: 'B', to: 'C', weight: 1 },
    { from: 'C', to: 'D', weight: 8 },
  ],
  directed: false,
  startNode: 'A',
};

function* floydWarshall(input: GraphInput): Generator<AnimationStep<GraphState>> {
  const theme = getCanvasTheme();
  const { nodes, edges, directed } = input;
  const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

  const stateNodes = nodes.map((n) => ({ ...n, label: n.id }));

  const n = nodes.length;
  const INF = Infinity;
  const dist: number[][] = Array.from({ length: n }, () => Array(n).fill(INF));

  for (let i = 0; i < n; i++) dist[i][i] = 0;

  for (const edge of edges) {
    const u = idToIdx.get(edge.from)!;
    const v = idToIdx.get(edge.to)!;
    dist[u][v] = Math.min(dist[u][v], edge.weight);
    if (!directed) {
      dist[v][u] = Math.min(dist[v][u], edge.weight);
    }
  }

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed,
      visited: [],
      currentNode: null,
      frontier: [],
      distMatrix: dist.map((row) => [...row]),
      order: [],
    },
    highlights: [],
    description: 'Initialize distance matrix from edges',
    pseudoLine: 0,
  };

  for (let k = 0; k < n; k++) {
    yield {
      data: {
        nodes: stateNodes,
        edges,
        directed,
        visited: [],
        currentNode: nodes[k].id,
        frontier: [],
        distMatrix: dist.map((row) => [...row]),
        step: k,
        order: [],
      },
      highlights: [
        { elements: [k], color: theme.barPivot, label: `k=${nodes[k].id}` },
      ],
      description: `Intermediate node k=${nodes[k].id}`,
      pseudoLine: 1,
    };

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] !== INF && dist[k][j] !== INF) {
          const through = dist[i][k] + dist[k][j];
          if (through < dist[i][j]) {
            dist[i][j] = through;

            yield {
              data: {
                nodes: stateNodes,
                edges,
                directed,
                visited: [],
                currentNode: nodes[k].id,
                frontier: [],
                distMatrix: dist.map((row) => [...row]),
                step: k,
                order: [],
              },
              highlights: [
                { elements: [k], color: theme.barPivot, label: `k=${nodes[k].id}` },
                { elements: [i, j], color: theme.barCompare, label: `Updated [${nodes[i].id}][${nodes[j].id}]` },
              ],
              description: `dist[${nodes[i].id}][${nodes[j].id}] = ${dist[i][k]}+${dist[k][j]} = ${through}`,
              pseudoLine: 5,
            };
          }
        }
      }
    }
  }

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed,
      visited: [...nodes.map((nd) => nd.id)],
      currentNode: null,
      frontier: [],
      distMatrix: dist.map((row) => [...row]),
      order: [],
    },
    highlights: nodes.map((_, i) => ({
      elements: [i],
      color: theme.barSorted,
      label: 'All-pairs shortest',
    })),
    description: 'Floyd-Warshall complete — all-pairs shortest paths computed',
    pseudoLine: 6,
  };
}

export const floydWarshallModule: AlgorithmModule<GraphInput, GraphState> = {
  meta: {
    id: 'floyd-warshall',
    name: 'Floyd-Warshall',
    description: 'All-pairs shortest paths via dynamic programming',
    path: '/graphs/floyd-warshall',
    complexity: { time: 'O(V³)', space: 'O(V²)' },
  },
  category: 'graphs',
  inputSchema: {
    fields: [
      { key: 'nodes', label: 'Nodes', type: 'graph', required: true },
      { key: 'edges', label: 'Edges', type: 'graph', required: true },
    ],
  },
  generateInput: () => ({ ...defaultGraph }),
  execute: floydWarshall,
  pseudoCode: [
    'init dist matrix from edges',
    'for k = 0 to V-1:',
    '  for i = 0 to V-1:',
    '    for j = 0 to V-1:',
    '      if dist[i][k] + dist[k][j] < dist[i][j]:',
    '        dist[i][j] = dist[i][k] + dist[k][j]',
    'end for',
  ],
};
