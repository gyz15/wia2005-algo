import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';
import type { GraphInput, GraphState } from './bfs';

const defaultDAG: GraphInput = {
  nodes: [
    { id: 'A', x: 0.1, y: 0.35 },
    { id: 'B', x: 0.3, y: 0.15 },
    { id: 'C', x: 0.3, y: 0.6 },
    { id: 'D', x: 0.55, y: 0.15 },
    { id: 'E', x: 0.55, y: 0.6 },
    { id: 'F', x: 0.8, y: 0.35 },
  ],
  edges: [
    { from: 'A', to: 'B', weight: 1 },
    { from: 'A', to: 'C', weight: 1 },
    { from: 'B', to: 'D', weight: 1 },
    { from: 'C', to: 'E', weight: 1 },
    { from: 'D', to: 'F', weight: 1 },
    { from: 'E', to: 'F', weight: 1 },
    { from: 'B', to: 'E', weight: 1 },
  ],
  directed: true,
  startNode: 'A',
};

function* topologicalSort(input: GraphInput): Generator<AnimationStep<GraphState>> {
  const theme = getCanvasTheme();
  const { nodes, edges } = input;
  const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

  const stateNodes = nodes.map((n) => ({ ...n, label: n.id }));

  const adj = new Map<string, string[]>();
  for (const node of nodes) adj.set(node.id, []);
  for (const edge of edges) {
    adj.get(edge.from)?.push(edge.to);
  }

  const visited = new Set<string>();
  const result: string[] = [];

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed: true,
      visited: [],
      currentNode: null,
      frontier: [],
      order: [],
    },
    highlights: [],
    description: 'Starting topological sort (DFS-based)',
    pseudoLine: 0,
  };

  function* dfsVisit(node: string): Generator<AnimationStep<GraphState>> {
    visited.add(node);

    yield {
      data: {
        nodes: stateNodes,
        edges,
        directed: true,
        visited: [...visited],
        currentNode: node,
        frontier: [],
        order: [...result],
      },
      highlights: [
        { elements: [idToIdx.get(node)!], color: theme.barCompare, label: 'DFS current' },
        ...[...visited]
          .filter((id) => id !== node)
          .map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSorted,
            label: 'Visited',
          })),
      ],
      description: `DFS from ${node}, mark as visited`,
      pseudoLine: 4,
    };

    const neighbors = adj.get(node) ?? [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        yield {
          data: {
            nodes: stateNodes,
            edges,
            directed: true,
            visited: [...visited],
            currentNode: node,
            frontier: [neighbor],
            order: [...result],
          },
          highlights: [
            { elements: [idToIdx.get(node)!], color: theme.barCompare, label: 'DFS current' },
            { elements: [idToIdx.get(neighbor)!], color: theme.barPivot, label: 'Exploring' },
            ...[...visited]
              .filter((id) => id !== node)
              .map((id) => ({
                elements: [idToIdx.get(id)!],
                color: theme.barSorted,
                label: 'Visited',
              })),
          ],
          description: `Explore edge ${node} → ${neighbor}`,
          pseudoLine: 6,
        };

        yield* dfsVisit(neighbor);
      }
    }

    result.unshift(node);

    yield {
      data: {
        nodes: stateNodes,
        edges,
        directed: true,
        visited: [...visited],
        currentNode: node,
        frontier: [],
        order: [...result],
      },
      highlights: [
        { elements: [idToIdx.get(node)!], color: theme.barPivot, label: 'Added to result' },
        ...[...visited]
          .filter((id) => id !== node)
          .map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSorted,
            label: 'Visited',
          })),
      ],
      description: `Finished ${node}, prepend to result: [${result.join(', ')}]`,
      pseudoLine: 7,
    };
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      yield {
        data: {
          nodes: stateNodes,
          edges,
          directed: true,
          visited: [...visited],
          currentNode: node.id,
          frontier: [],
          order: [...result],
        },
        highlights: [
          { elements: [idToIdx.get(node.id)!], color: theme.barCompare, label: 'Starting DFS' },
          ...[...visited].map((id) => ({
            elements: [idToIdx.get(id)!],
            color: theme.barSorted,
            label: 'Visited',
          })),
        ],
        description: `Unvisited node ${node.id}, start DFS`,
        pseudoLine: 1,
      };

      yield* dfsVisit(node.id);
    }
  }

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed: true,
      visited: [...visited],
      currentNode: null,
      frontier: [],
      order: [...result],
    },
    highlights: nodes.map((_, i) => ({
      elements: [i],
      color: theme.barSorted,
      label: 'Topological order',
    })),
    description: `Topological sort complete: ${result.join(' → ')}`,
    pseudoLine: 7,
  };
}

export const topologicalSortModule: AlgorithmModule<GraphInput, GraphState> = {
  meta: {
    id: 'topological-sort',
    name: 'Topological Sort',
    description: 'DFS-based topological ordering of a DAG',
    path: '/graphs/topological-sort',
    complexity: { time: 'O(V+E)', space: 'O(V)' },
  },
  category: 'graphs',
  inputSchema: {
    fields: [
      { key: 'nodes', label: 'Nodes', type: 'graph', required: true },
      { key: 'edges', label: 'Edges', type: 'graph', required: true },
    ],
  },
  generateInput: () => ({ ...defaultDAG }),
  execute: topologicalSort,
  pseudoCode: [
    'for each node:',
    '  if not visited: dfs(node)',
    '',
    'dfs(node):',
    '  mark visited',
    '  for each neighbor:',
    '    if not visited: dfs(neighbor)',
    '  push node to front of result',
  ],
};
