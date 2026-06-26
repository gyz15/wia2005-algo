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
  endNode: 'F',
};

function* dijkstra(input: GraphInput): Generator<AnimationStep<GraphState>> {
  const theme = getCanvasTheme();
  const { nodes, edges, directed, startNode } = input;
  const start = startNode ?? nodes[0].id;
  const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

  const stateNodes = nodes.map((n) => ({ ...n, label: n.id }));

  const adj = new Map<string, { to: string; weight: number }[]>();
  for (const node of nodes) adj.set(node.id, []);
  for (const edge of edges) {
    adj.get(edge.from)?.push({ to: edge.to, weight: edge.weight });
    if (!directed) {
      adj.get(edge.to)?.push({ to: edge.from, weight: edge.weight });
    }
  }

  const dist: Record<string, number> = {};
  const pred: Record<string, string | null> = {};
  for (const node of nodes) {
    dist[node.id] = Infinity;
    pred[node.id] = null;
  }
  dist[start] = 0;

  const visited = new Set<string>();

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed,
      visited: [],
      currentNode: null,
      frontier: [],
      distances: { ...dist },
      predecessors: { ...pred },
      order: [],
    },
    highlights: [
      { elements: [idToIdx.get(start)!], color: theme.barCompare, label: 'Start (dist=0)' },
    ],
    description: `Initialize: dist[${start}]=0, all others=∞`,
    pseudoLine: 0,
  };

  while (visited.size < nodes.length) {
    let u: string | null = null;
    let minDist = Infinity;
    for (const node of nodes) {
      if (!visited.has(node.id) && dist[node.id] < minDist) {
        minDist = dist[node.id];
        u = node.id;
      }
    }

    if (u === null) break;

    visited.add(u);

    yield {
      data: {
        nodes: stateNodes,
        edges,
        directed,
        visited: [...visited],
        currentNode: u,
        frontier: [],
        distances: { ...dist },
        predecessors: { ...pred },
        order: [],
      },
      highlights: [
        { elements: [idToIdx.get(u)!], color: theme.barCompare, label: 'Extract min' },
        ...[...visited]
          .filter((id) => id !== u)
          .map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSorted,
            label: 'Finalized',
          })),
      ],
      description: `Extract min: ${u} with dist=${dist[u]}`,
      pseudoLine: 3,
    };

    const neighbors = adj.get(u) ?? [];
    for (const { to: v, weight: w } of neighbors) {
      if (visited.has(v)) continue;

      const newDist = dist[u] + w;
      if (newDist < dist[v]) {
        dist[v] = newDist;
        pred[v] = u;

        yield {
          data: {
            nodes: stateNodes,
            edges,
            directed,
            visited: [...visited],
            currentNode: u,
            frontier: [v],
            distances: { ...dist },
            predecessors: { ...pred },
            order: [],
          },
          highlights: [
            { elements: [idToIdx.get(u)!], color: theme.barCompare, label: 'Relaxing from' },
            { elements: [idToIdx.get(v)!], color: theme.barPivot, label: 'Updated' },
            ...[...visited]
              .filter((id) => id !== u)
              .map((id) => ({
                elements: [idToIdx.get(id)!],
                color: theme.barSorted,
                label: 'Finalized',
              })),
          ],
          description: `Relax edge ${u}→${v}: dist[${v}] = ${dist[u]}+${w} = ${newDist}`,
          pseudoLine: 7,
        };
      }
    }
  }

  const distStr = nodes.map((n) => `${n.id}=${dist[n.id] === Infinity ? '∞' : dist[n.id]}`).join(', ');

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed,
      visited: [...visited],
      currentNode: null,
      frontier: [],
      distances: { ...dist },
      predecessors: { ...pred },
      order: [],
    },
    highlights: nodes.map((_, i) => ({
      elements: [i],
      color: theme.barSorted,
      label: 'Shortest path found',
    })),
    description: `Dijkstra complete. ${distStr}`,
    pseudoLine: 9,
  };
}

export const dijkstraModule: AlgorithmModule<GraphInput, GraphState> = {
  meta: {
    id: 'dijkstra',
    name: "Dijkstra's Shortest Path",
    description: 'Find shortest paths from source using greedy relaxation',
    path: '/graphs/dijkstra',
    complexity: { time: 'O(V²)', space: 'O(V)' },
  },
  category: 'graphs',
  inputSchema: {
    fields: [
      { key: 'nodes', label: 'Nodes', type: 'graph', required: true },
      { key: 'edges', label: 'Edges', type: 'graph', required: true },
    ],
  },
  generateInput: () => ({ ...defaultGraph }),
  execute: dijkstra,
  pseudoCode: [
    'dist[start] = 0; all others = ∞',
    'pq = [(0, start)]',
    'while pq not empty:',
    '  (d, u) = extractMin()',
    '  if d > dist[u]: continue',
    '  for each edge (u, v, w):',
    '    if dist[u] + w < dist[v]:',
    '      dist[v] = dist[u] + w',
    '      pq.add((dist[v], v))',
    'end while',
  ],
};
