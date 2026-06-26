import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';
import type { GraphInput, GraphState } from './bfs';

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

function* dfs(input: GraphInput): Generator<AnimationStep<GraphState>> {
  const theme = getCanvasTheme();
  const { nodes, edges, directed, startNode } = input;
  const start = startNode ?? nodes[0].id;
  const adj = buildAdj(nodes, edges, directed);
  const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

  const stateNodes = nodes.map((n) => ({ ...n, label: n.id }));

  const visited = new Set<string>();
  const stack: string[] = [start];
  const order: string[] = [];

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed,
      visited: [],
      currentNode: null,
      frontier: [start],
      order: [],
    },
    highlights: [
      { elements: [idToIdx.get(start)!], color: theme.barSwap, label: 'Stack' },
    ],
    description: `Push start node ${start} onto stack`,
    pseudoLine: 0,
  };

  while (stack.length > 0) {
    const node = stack.pop()!;

    if (visited.has(node)) {
      yield {
        data: {
          nodes: stateNodes,
          edges,
          directed,
          visited: [...visited],
          currentNode: node,
          frontier: [...stack],
          order: [...order],
        },
        highlights: [
          { elements: [idToIdx.get(node)!], color: theme.barCompare, label: 'Already visited' },
          ...stack.map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSwap,
            label: 'Stack',
          })),
          ...[...visited].map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSorted,
            label: 'Visited',
          })),
        ],
        description: `Pop ${node} — already visited, skip`,
        pseudoLine: 3,
      };
      continue;
    }

    visited.add(node);
    order.push(node);

    yield {
      data: {
        nodes: stateNodes,
        edges,
        directed,
        visited: [...visited],
        currentNode: node,
        frontier: [...stack],
        order: [...order],
      },
      highlights: [
        { elements: [idToIdx.get(node)!], color: theme.barCompare, label: 'Current' },
        ...stack.map((id) => ({
          elements: [idToIdx.get(id)!],
          color: theme.barSwap,
          label: 'Stack',
        })),
        ...[...visited]
          .filter((id) => id !== node)
          .map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSorted,
            label: 'Visited',
          })),
      ],
      description: `Pop ${node}, mark as visited`,
      pseudoLine: 4,
    };

    const neighbors = adj.get(node) ?? [];
    for (const { to: neighbor } of neighbors) {
      if (!visited.has(neighbor)) {
        stack.push(neighbor);

        yield {
          data: {
            nodes: stateNodes,
            edges,
            directed,
            visited: [...visited],
            currentNode: node,
            frontier: [...stack],
            order: [...order],
          },
          highlights: [
            { elements: [idToIdx.get(node)!], color: theme.barCompare, label: 'Current' },
            { elements: [idToIdx.get(neighbor)!], color: theme.barPivot, label: 'Pushing' },
            ...stack
              .filter((id) => id !== neighbor)
              .map((id) => ({
                elements: [idToIdx.get(id)!],
                color: theme.barSwap,
                label: 'Stack',
              })),
            ...[...visited]
              .filter((id) => id !== node)
              .map((id) => ({
                elements: [idToIdx.get(id)!],
                color: theme.barSorted,
                label: 'Visited',
              })),
          ],
          description: `Push unvisited neighbor ${neighbor} onto stack`,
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
    description: `DFS complete. Order: ${order.join(' → ')}`,
    pseudoLine: 7,
  };
}

export const dfsModule: AlgorithmModule<GraphInput, GraphState> = {
  meta: {
    id: 'dfs',
    name: 'Depth-First Search',
    description: 'Explore graph depth-first using a stack',
    path: '/graphs/dfs',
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
  execute: dfs,
  pseudoCode: [
    'stack = [start]; visited = {}',
    'while stack not empty:',
    '  node = pop()',
    '  if node not visited:',
    '    visited.add(node)',
    '    for each neighbor of node:',
    '      if not visited: push(neighbor)',
    'end while',
  ],
};
