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

function* prim(input: GraphInput): Generator<AnimationStep<GraphState>> {
  const theme = getCanvasTheme();
  const { nodes, edges, startNode } = input;
  const start = startNode ?? nodes[0].id;
  const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

  const stateNodes = nodes.map((n) => ({ ...n, label: n.id }));

  const adj = new Map<string, { to: string; weight: number }[]>();
  for (const node of nodes) adj.set(node.id, []);
  for (const edge of edges) {
    adj.get(edge.from)?.push({ to: edge.to, weight: edge.weight });
    adj.get(edge.to)?.push({ to: edge.from, weight: edge.weight });
  }

  const visited = new Set<string>();
  const mstEdges: { from: string; to: string; weight: number }[] = [];

  visited.add(start);

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed: false,
      visited: [start],
      currentNode: start,
      frontier: [],
      mstEdges: [],
      order: [],
    },
    highlights: [
      { elements: [idToIdx.get(start)!], color: theme.barSorted, label: 'MST' },
    ],
    description: `Start Prim's from node ${start}`,
    pseudoLine: 0,
  };

  const pq: { w: number; from: string; to: string }[] = [];

  for (const { to, weight } of adj.get(start) ?? []) {
    pq.push({ w: weight, from: start, to });
  }

  while (pq.length > 0) {
    pq.sort((a, b) => a.w - b.w);
    const minEdge = pq.shift()!;

    if (visited.has(minEdge.to)) continue;

    visited.add(minEdge.to);
    mstEdges.push({ from: minEdge.from, to: minEdge.to, weight: minEdge.w });

    yield {
      data: {
        nodes: stateNodes,
        edges,
        directed: false,
        visited: [...visited],
        currentNode: minEdge.to,
        frontier: [],
        mstEdges: [...mstEdges],
        order: [],
      },
      highlights: [
        { elements: [idToIdx.get(minEdge.to)!], color: theme.barCompare, label: 'Just added' },
        ...[...visited]
          .filter((id) => id !== minEdge.to)
          .map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSorted,
            label: 'In MST',
          })),
      ],
      description: `Add edge ${minEdge.from}→${minEdge.to} (w=${minEdge.w}) to MST. Total: ${mstEdges.reduce((s, e) => s + e.weight, 0)}`,
      pseudoLine: 6,
    };

    for (const { to, weight } of adj.get(minEdge.to) ?? []) {
      if (!visited.has(to)) {
        pq.push({ w: weight, from: minEdge.to, to });
      }
    }
  }

  const totalWeight = mstEdges.reduce((s, e) => s + e.weight, 0);

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed: false,
      visited: [...visited],
      currentNode: null,
      frontier: [],
      mstEdges: [...mstEdges],
      order: [],
    },
    highlights: nodes.map((_, i) => ({
      elements: [i],
      color: theme.barSorted,
      label: 'MST complete',
    })),
    description: `Prim's complete. MST weight: ${totalWeight}, edges: ${mstEdges.length}`,
    pseudoLine: 10,
  };
}

export const primModule: AlgorithmModule<GraphInput, GraphState> = {
  meta: {
    id: 'prim',
    name: "Prim's MST",
    description: 'Minimum spanning tree via greedy node expansion',
    path: '/graphs/prim',
    complexity: { time: 'O(E log V)', space: 'O(V)' },
  },
  category: 'graphs',
  inputSchema: {
    fields: [
      { key: 'nodes', label: 'Nodes', type: 'graph', required: true },
      { key: 'edges', label: 'Edges', type: 'graph', required: true },
    ],
  },
  generateInput: () => ({ ...defaultGraph }),
  execute: prim,
  pseudoCode: [
    'visited = {start}; mstEdges = []',
    'for each neighbor of start:',
    '  add edge to pq',
    'while pq not empty:',
    '  (w, u, v) = extractMin()',
    '  if v not visited:',
    '    visited.add(v)',
    '    mstEdges.add((u, v, w))',
    '    for each neighbor of v:',
    '      if not visited: add edge to pq',
    'end while',
  ],
};
