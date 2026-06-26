import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

export interface GraphInput {
  nodes: { id: string; x: number; y: number }[];
  edges: { from: string; to: string; weight: number }[];
  directed: boolean;
  startNode?: string;
  endNode?: string;
}

export interface GraphState {
  nodes: { id: string; x: number; y: number; label: string }[];
  edges: { from: string; to: string; weight: number }[];
  directed: boolean;
  visited: string[];
  currentNode: string | null;
  frontier: string[];
  distances?: Record<string, number>;
  predecessors?: Record<string, string | null>;
  mstEdges?: { from: string; to: string; weight: number }[];
  distMatrix?: number[][];
  step?: number;
  order?: string[];
}

function buildAdj(
  nodes: { id: string }[],
  edges: { from: string; to: string; weight: number }[],
  directed: boolean
): Map<string, { to: string; weight: number }[]> {
  const adj = new Map<string, { to: string; weight: number }[]>();
  for (const node of nodes) adj.set(node.id, []);
  for (const edge of edges) {
    adj.get(edge.from)?.push({ to: edge.to, weight: edge.weight });
    if (!directed) {
      adj.get(edge.to)?.push({ to: edge.from, weight: edge.weight });
    }
  }
  return adj;
}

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

function* bfs(input: GraphInput): Generator<AnimationStep<GraphState>> {
  const theme = getCanvasTheme();
  const { nodes, edges, directed, startNode } = input;
  const start = startNode ?? nodes[0].id;
  const adj = buildAdj(nodes, edges, directed);
  const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

  const stateNodes = nodes.map((n) => ({ ...n, label: n.id }));

  const visited = new Set<string>();
  const queue: string[] = [start];
  visited.add(start);
  const order: string[] = [];

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed,
      visited: [start],
      currentNode: null,
      frontier: [start],
      order: [],
    },
    highlights: [
      { elements: [idToIdx.get(start)!], color: theme.barSwap, label: 'Queue' },
    ],
    description: `Enqueue start node ${start}, mark as discovered`,
    pseudoLine: 0,
  };

  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);

    yield {
      data: {
        nodes: stateNodes,
        edges,
        directed,
        visited: [...visited],
        currentNode: node,
        frontier: [...queue],
        order: [...order],
      },
      highlights: [
        { elements: [idToIdx.get(node)!], color: theme.barCompare, label: 'Current' },
        ...queue.map((id) => ({
          elements: [idToIdx.get(id)!],
          color: theme.barSwap,
          label: 'Queue',
        })),
        ...[...visited]
          .filter((id) => id !== node && !queue.includes(id))
          .map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSorted,
            label: 'Visited',
          })),
      ],
      description: `Dequeue ${node}, visiting in BFS order`,
      pseudoLine: 2,
    };

    const neighbors = adj.get(node) ?? [];
    for (const { to: neighbor } of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);

        yield {
          data: {
            nodes: stateNodes,
            edges,
            directed,
            visited: [...visited],
            currentNode: node,
            frontier: [...queue],
            order: [...order],
          },
          highlights: [
            { elements: [idToIdx.get(node)!], color: theme.barCompare, label: 'Current' },
            { elements: [idToIdx.get(neighbor)!], color: theme.barPivot, label: 'Enqueueing' },
            ...queue
              .filter((id) => id !== neighbor)
              .map((id) => ({
                elements: [idToIdx.get(id)!],
                color: theme.barSwap,
                label: 'Queue',
              })),
            ...[...visited]
              .filter((id) => id !== node && !queue.includes(id))
              .map((id) => ({
                elements: [idToIdx.get(id)!],
                color: theme.barSorted,
                label: 'Visited',
              })),
          ],
          description: `Discover neighbor ${neighbor}, enqueue it`,
          pseudoLine: 6,
        };
      }
    }
  }

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed,
      visited: [...visited],
      currentNode: null,
      frontier: [],
      order: [...order],
    },
    highlights: nodes.map((_n, i) => ({
      elements: [i],
      color: theme.barSorted,
      label: 'Visited',
    })),
    description: `BFS complete. Order: ${order.join(' → ')}`,
    pseudoLine: 7,
  };
}

export const bfsModule: AlgorithmModule<GraphInput, GraphState> = {
  meta: {
    id: 'bfs',
    name: 'Breadth-First Search',
    description: 'Explore graph level by level using a queue',
    path: '/graphs/bfs',
    complexity: { time: 'O(V+E)', space: 'O(V)' },
  },
  category: 'graphs',
  inputSchema: {
    fields: [
      { key: 'nodes', label: 'Nodes', type: 'graph', required: true },
      { key: 'edges', label: 'Edges', type: 'graph', required: true },
    ],
  },
  generateInput: () => ({ ...defaultGraph }),
  execute: bfs,
  pseudoCode: [
    'queue = [start]; visited = {start}',
    'while queue not empty:',
    '  node = dequeue()',
    '  for each neighbor of node:',
    '    if neighbor not visited:',
    '      visited.add(neighbor)',
    '      enqueue(neighbor)',
    'end while',
  ],
};
