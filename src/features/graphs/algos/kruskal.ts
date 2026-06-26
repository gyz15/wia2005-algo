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

function* kruskal(input: GraphInput): Generator<AnimationStep<GraphState>> {
  const theme = getCanvasTheme();
  const { nodes, edges } = input;
  const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

  const stateNodes = nodes.map((n) => ({ ...n, label: n.id }));

  const parent = new Map<string, string>();
  const rank = new Map<string, number>();
  for (const node of nodes) {
    parent.set(node.id, node.id);
    rank.set(node.id, 0);
  }

  function find(x: string): string {
    if (parent.get(x) !== x) {
      parent.set(x, find(parent.get(x)!));
    }
    return parent.get(x)!;
  }

  function union(x: string, y: string): boolean {
    const px = find(x);
    const py = find(y);
    if (px === py) return false;
    if (rank.get(px)! < rank.get(py)!) {
      parent.set(px, py);
    } else if (rank.get(px)! > rank.get(py)!) {
      parent.set(py, px);
    } else {
      parent.set(py, px);
      rank.set(px, rank.get(px)! + 1);
    }
    return true;
  }

  const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed: false,
      visited: [],
      currentNode: null,
      frontier: [],
      mstEdges: [],
      order: [],
    },
    highlights: [],
    description: `Sort edges by weight: ${sortedEdges.map((e) => `${e.from}-${e.to}(${e.weight})`).join(', ')}`,
    pseudoLine: 0,
  };

  const mstEdges: { from: string; to: string; weight: number }[] = [];

  for (const edge of sortedEdges) {
    const pu = find(edge.from);
    const pv = find(edge.to);

    if (pu !== pv) {
      union(edge.from, edge.to);
      mstEdges.push(edge);

      yield {
        data: {
          nodes: stateNodes,
          edges,
          directed: false,
          visited: [],
          currentNode: null,
          frontier: [],
          mstEdges: [...mstEdges],
          order: [],
        },
        highlights: [
          { elements: [idToIdx.get(edge.from)!, idToIdx.get(edge.to)!], color: theme.barSwap, label: 'Added to MST' },
        ],
        description: `Add edge ${edge.from}→${edge.to} (w=${edge.weight}) to MST. Total weight: ${mstEdges.reduce((s, e) => s + e.weight, 0)}`,
        pseudoLine: 4,
      };
    } else {
      yield {
        data: {
          nodes: stateNodes,
          edges,
          directed: false,
          visited: [],
          currentNode: null,
          frontier: [],
          mstEdges: [...mstEdges],
          order: [],
        },
        highlights: [
          { elements: [idToIdx.get(edge.from)!, idToIdx.get(edge.to)!], color: theme.barCompare, label: 'Skipped (cycle)' },
        ],
        description: `Skip edge ${edge.from}→${edge.to} (w=${edge.weight}) — would form cycle`,
        pseudoLine: 2,
      };
    }
  }

  const totalWeight = mstEdges.reduce((s, e) => s + e.weight, 0);

  yield {
    data: {
      nodes: stateNodes,
      edges,
      directed: false,
      visited: [...nodes.map((n) => n.id)],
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
    description: `Kruskal complete. MST weight: ${totalWeight}, edges: ${mstEdges.length}`,
    pseudoLine: 5,
  };
}

export const kruskalModule: AlgorithmModule<GraphInput, GraphState> = {
  meta: {
    id: 'kruskal',
    name: "Kruskal's MST",
    description: 'Minimum spanning tree via edge sorting and union-find',
    path: '/graphs/kruskal',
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
  execute: kruskal,
  pseudoCode: [
    'sort edges by weight',
    'for each edge (u, v, w) in order:',
    '  if find(u) != find(v):',
    '    union(u, v)',
    '    add edge to MST',
    'end for',
  ],
};
