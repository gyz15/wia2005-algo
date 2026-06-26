import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type HuffmanNode = {
  id: string;
  label: string;
  freq: number;
  left: string | null;
  right: string | null;
  x: number;
  y: number;
};

type HuffmanState = {
  nodes: HuffmanNode[];
  merging: [string, string];
  newParent: string | null;
  codes: Record<string, string>;
};

type HuffmanInput = { chars: { char: string; freq: number }[] };

function* huffmanCoding(
  input: HuffmanInput,
): Generator<AnimationStep<HuffmanState>> {
  const theme = getCanvasTheme();

  // Handle InputForm auto-unwrap: input may be the array directly
  const chars = Array.isArray(input) ? input : input.chars;

  // Create leaf nodes
  let nodeId = 0;
  const nodes: HuffmanNode[] = chars.map((c: { char: string; freq: number }) => ({
    id: `n${nodeId++}`,
    label: c.char,
    freq: c.freq,
    left: null,
    right: null,
    x: 0,
    y: 0,
  }));

  // Step 1: show leaf nodes
  yield {
    data: {
      nodes: nodes.map((n) => ({ ...n })),
      merging: ['', ''],
      newParent: null,
      codes: {},
    },
    highlights: [],
    description: `Created ${nodes.length} leaf nodes`,
    pseudoLine: 0,
  };

  // Priority queue simulation using sorted array
  const queue = [...nodes].sort((a, b) => a.freq - b.freq);

  // Step 2: show queue
  yield {
    data: {
      nodes: nodes.map((n) => ({ ...n })),
      merging: ['', ''],
      newParent: null,
      codes: {},
    },
    highlights: [],
    description: 'All nodes inserted into min-priority queue',
    pseudoLine: 1,
  };

  while (queue.length > 1) {
    const x = queue.shift()!;
    const y = queue.shift()!;

    // Show extraction
    yield {
      data: {
        nodes: nodes.map((n) => ({ ...n })),
        merging: [x.id, y.id],
        newParent: null,
        codes: {},
      },
      highlights: [
        { elements: [nodes.findIndex((n) => n.id === x.id)], color: theme.barCompare, label: 'Min 1' },
        { elements: [nodes.findIndex((n) => n.id === y.id)], color: theme.barCompare, label: 'Min 2' },
      ],
      description: `Extract two minimum: ${x.label}(${x.freq}) and ${y.label}(${y.freq})`,
      pseudoLine: 3,
    };

    // Create new internal node
    const parentId = `n${nodeId++}`;
    const parentNode: HuffmanNode = {
      id: parentId,
      label: String(x.freq + y.freq),
      freq: x.freq + y.freq,
      left: x.id,
      right: y.id,
      x: 0,
      y: 0,
    };
    nodes.push(parentNode);

    // Insert into queue maintaining sorted order
    let insertIdx = queue.findIndex((n) => n.freq > parentNode.freq);
    if (insertIdx === -1) insertIdx = queue.length;
    queue.splice(insertIdx, 0, parentNode);

    // Show merge
    yield {
      data: {
        nodes: nodes.map((n) => ({ ...n })),
        merging: [x.id, y.id],
        newParent: parentId,
        codes: {},
      },
      highlights: [
        { elements: [nodes.findIndex((n) => n.id === parentId)], color: theme.barSwap, label: 'New node' },
      ],
      description: `Merge: ${x.label}(${x.freq}) + ${y.label}(${y.freq}) = ${parentNode.freq}`,
      pseudoLine: 6,
    };
  }

  // Compute layout positions for the final tree
  const root = queue[0];
  const nodeMap = new Map<string, HuffmanNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const leaves: string[] = [];
  function findLeaves(id: string): void {
    const node = nodeMap.get(id);
    if (!node) return;
    if (!node.left && !node.right) {
      leaves.push(id);
      return;
    }
    if (node.left) findLeaves(node.left);
    if (node.right) findLeaves(node.right);
  }
  findLeaves(root.id);

  const leafSpacing = Math.max(60, 800 / Math.max(leaves.length, 1));
  const leafPositions = new Map<string, number>();
  leaves.forEach((id, i) => {
    leafPositions.set(id, (i + 0.5) * leafSpacing);
  });

  function computeX(id: string): number {
    const node = nodeMap.get(id);
    if (!node) return 0;
    if (!node.left && !node.right) return leafPositions.get(id) ?? 0;
    const leftX = node.left ? computeX(node.left) : 0;
    const rightX = node.right ? computeX(node.right) : 0;
    return (leftX + rightX) / 2;
  }

  function computeDepth(id: string, depth: number): void {
    const node = nodeMap.get(id);
    if (!node) return;
    node.x = computeX(id);
    node.y = depth * 60 + 40;
    if (node.left) computeDepth(node.left, depth + 1);
    if (node.right) computeDepth(node.right, depth + 1);
  }
  computeDepth(root.id, 0);

  // Compute Huffman codes via tree traversal
  const codes: Record<string, string> = {};
  function assignCodes(id: string, code: string): void {
    const node = nodeMap.get(id);
    if (!node) return;
    if (!node.left && !node.right) {
      codes[node.label] = code || '0';
      return;
    }
    if (node.left) assignCodes(node.left, code + '0');
    if (node.right) assignCodes(node.right, code + '1');
  }
  assignCodes(root.id, '');

  // Final step: show complete tree with codes
  yield {
    data: {
      nodes: nodes.map((n) => ({ ...n })),
      merging: ['', ''],
      newParent: null,
      codes: { ...codes },
    },
    highlights: leaves.map((id) => ({
      elements: [nodes.findIndex((n) => n.id === id)],
      color: theme.barSorted,
      label: 'Leaf',
    })),
    description: `Huffman tree complete. Codes: ${Object.entries(codes).map(([c, code]) => `${c}=${code}`).join(', ')}`,
    pseudoLine: 8,
  };
}

export const huffmanCodingModule: AlgorithmModule<HuffmanInput, HuffmanState> = {
  meta: {
    id: 'huffman-coding',
    name: 'Huffman Coding',
    description: 'Build optimal prefix-free binary codes using a greedy tree construction',
    path: '/greedy/huffman-coding',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
  },
  category: 'greedy',
  inputSchema: {
    fields: [
      { key: 'chars', label: 'Characters', type: 'array', required: true },
    ],
  },
  generateInput: () => ({
    chars: [
      { char: 'a', freq: 45 },
      { char: 'b', freq: 13 },
      { char: 'c', freq: 12 },
      { char: 'd', freq: 16 },
      { char: 'e', freq: 9 },
      { char: 'f', freq: 5 },
    ],
  }),
  execute: huffmanCoding,
  pseudoCode: [
    'create leaf node for each character',
    'insert all into min-priority queue',
    'while queue has more than 1 node:',
    '  x = extractMin()',
    '  y = extractMin()',
    '  z = new node(freq = x.freq + y.freq)',
    '  z.left = x, z.right = y',
    '  insert z into queue',
    'root = extractMin()',
  ],
};
