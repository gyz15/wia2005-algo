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
    { from: 'B', to: 'C', weight: -1 },
    { from: 'C', to: 'D', weight: 8 },
  ],
  directed: true,
  startNode: 'A',
  endNode: 'F',
};

function* bellmanFord(input: GraphInput): Generator<AnimationStep<GraphState>> {
  const theme = getCanvasTheme();
  const { nodes, edges, directed, startNode } = input;
  const start = startNode ?? nodes[0].id;
  const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

  const stateNodes = nodes.map((n) => ({ ...n, label: n.id }));

  const allEdges = [...edges];
  if (!directed) {
    for (const edge of edges) {
      allEdges.push({ from: edge.to, to: edge.from, weight: edge.weight });
    }
  }

  const dist: Record<string, number> = {};
  const pred: Record<string, string | null> = {};
  for (const node of nodes) {
    dist[node.id] = Infinity;
    pred[node.id] = null;
  }
  dist[start] = 0;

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

  const V = nodes.length;

  for (let pass = 1; pass <= V - 1; pass++) {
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
      highlights: [],
      description: `Pass ${pass} of ${V - 1}: relaxing all edges`,
      pseudoLine: 1,
    };

    for (const edge of allEdges) {
      if (dist[edge.from] === Infinity) continue;

      const newDist = dist[edge.from] + edge.weight;
      if (newDist < dist[edge.to]) {
        dist[edge.to] = newDist;
        pred[edge.to] = edge.from;

        yield {
          data: {
            nodes: stateNodes,
            edges,
            directed,
            visited: [],
            currentNode: edge.from,
            frontier: [edge.to],
            distances: { ...dist },
            predecessors: { ...pred },
            order: [],
          },
          highlights: [
            { elements: [idToIdx.get(edge.from)!], color: theme.barCompare, label: 'Relaxing from' },
            { elements: [idToIdx.get(edge.to)!], color: theme.barPivot, label: 'Updated' },
          ],
          description: `Relax ${edge.from}→${edge.to} (w=${edge.weight}): dist[${edge.to}] = ${newDist}`,
          pseudoLine: 4,
        };
      }
    }
  }

  for (const edge of allEdges) {
    if (dist[edge.from] === Infinity) continue;
    if (dist[edge.from] + edge.weight < dist[edge.to]) {
      yield {
        data: {
          nodes: stateNodes,
          edges,
          directed,
          visited: [],
          currentNode: edge.from,
          frontier: [edge.to],
          distances: { ...dist },
          predecessors: { ...pred },
          order: [],
        },
        highlights: [
          { elements: [idToIdx.get(edge.from)!, idToIdx.get(edge.to)!], color: theme.barCompare, label: 'Negative cycle!' },
        ],
        description: `Negative cycle detected: ${edge.from}→${edge.to} can still be relaxed`,
        pseudoLine: 7,
      };
      return;
    }
  }

  const distStr = nodes.map((n) => `${n.id}=${dist[n.id] === Infinity ? '∞' : dist[n.id]}`).join(', ');

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed,
      visited: [...nodes.map((n) => n.id)],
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
    description: `Bellman-Ford complete. ${distStr}`,
    pseudoLine: 7,
  };
}

export const bellmanFordModule: AlgorithmModule<GraphInput, GraphState> = {
  meta: {
    id: 'bellman-ford',
    name: 'Bellman-Ford',
    description: 'Shortest paths with negative edge weights',
    path: '/graphs/bellman-ford',
    complexity: { time: 'O(VE)', space: 'O(V)' },
  },
  category: 'graphs',
  inputSchema: {
    fields: [
      { key: 'nodes', label: 'Nodes', type: 'graph', required: true },
      { key: 'edges', label: 'Edges', type: 'graph', required: true },
    ],
  },
  generateInput: () => ({ ...defaultGraph }),
  execute: bellmanFord,
  pseudoCode: [
    'dist[start] = 0; all others = ∞',
    'for i = 1 to V-1:',
    '  for each edge (u, v, w):',
    '    if dist[u] + w < dist[v]:',
    '      dist[v] = dist[u] + w',
    'for each edge (u, v, w):',
    '  if dist[u] + w < dist[v]:',
    '    return "negative cycle"',
  ],
};
