import type { AnimationStep, AlgorithmModule } from '@/shared/types';

type Item = { value: number; weight: number };

export type KnapsackInput = {
  capacity: number;
  items: Item[] | number[];
};

export type KnapsackState = {
  capacity: number;
  items: Item[];
  table: (number | null)[][];
  computing: { i: number; w: number } | null;
  comparing: { take: number; skip: number } | null;
  traceback: { i: number; w: number }[];
  included: number[];
};

/** Normalize items: accept either Item[] or flat number[] [v1,w1,v2,w2,...] */
function normalizeItems(raw: Item[] | number[]): Item[] {
  if (raw.length === 0) return [];
  if (typeof raw[0] === 'number') {
    const nums = raw as number[];
    const items: Item[] = [];
    for (let k = 0; k + 1 < nums.length; k += 2) {
      items.push({ value: nums[k], weight: nums[k + 1] });
    }
    return items;
  }
  return raw as Item[];
}

function* knapsack01(input: KnapsackInput): Generator<AnimationStep<KnapsackState>> {
  const { capacity } = input;
  const items = normalizeItems(input.items);
  const numItems = items.length;
  const W = capacity;

  // Initialize table
  const table: (number | null)[][] = Array.from({ length: numItems + 1 }, () =>
    Array(W + 1).fill(null)
  );

  // Base case: V[0][w] = 0
  for (let w = 0; w <= W; w++) {
    table[0][w] = 0;
  }

  yield {
    data: {
      capacity: W,
      items,
      table: table.map((r) => [...r]),
      computing: null,
      comparing: null,
      traceback: [],
      included: [],
    },
    highlights: [],
    description: `Initialize: V[0][w] = 0 for all w (no items available)`,
    pseudoLine: 0,
  };

  // Fill table
  for (let i = 1; i <= numItems; i++) {
    const { value: vi, weight: wi } = items[i - 1];

    for (let w = 0; w <= W; w++) {
      if (wi > w) {
        // Item too heavy — skip it
        table[i][w] = table[i - 1][w];
        yield {
          data: {
            capacity: W,
            items,
            table: table.map((r) => [...r]),
            computing: { i, w },
            comparing: null,
            traceback: [],
            included: [],
          },
          highlights: [],
          description: `Item ${i} (w=${wi}, v=${vi}) too heavy for capacity ${w}: V[${i}][${w}] = V[${i - 1}][${w}] = ${table[i - 1][w]}`,
          pseudoLine: 4,
        };
      } else {
        const skip = table[i - 1][w] ?? 0;
        const take = vi + (table[i - 1][w - wi] ?? 0);

        yield {
          data: {
            capacity: W,
            items,
            table: table.map((r) => [...r]),
            computing: { i, w },
            comparing: { take, skip },
            traceback: [],
            included: [],
          },
          highlights: [],
          description: `Item ${i} (w=${wi}, v=${vi}): max(skip=${skip}, take=${vi}+V[${i - 1}][${w - wi}]=${take}) = ${Math.max(skip, take)}`,
          pseudoLine: 6,
        };

        table[i][w] = Math.max(skip, take);
      }
    }
  }

  // Traceback
  const traceback: { i: number; w: number }[] = [];
  const included: number[] = [];
  let tw = W;

  for (let i = numItems; i >= 1; i--) {
    traceback.push({ i, w: tw });
    if ((table[i][tw] ?? 0) !== (table[i - 1][tw] ?? 0)) {
      included.push(i - 1);
      tw -= items[i - 1].weight;
    }

    yield {
      data: {
        capacity: W,
        items,
        table: table.map((r) => [...r]),
        computing: null,
        comparing: null,
        traceback: [...traceback],
        included: [...included],
      },
      highlights: [],
      description: included.length > 0 && included[included.length - 1] === i - 1
        ? `Traceback: include item ${i} (w=${items[i - 1].weight}, v=${items[i - 1].value})`
        : `Traceback: skip item ${i}`,
      pseudoLine: 7,
    };
  }

  // Final result
  const includedLabels = included.reverse().map((idx) => `${idx + 1}`).join(', ');
  yield {
    data: {
      capacity: W,
      items,
      table: table.map((r) => [...r]),
      computing: null,
      comparing: null,
      traceback,
      included: [...included],
    },
    highlights: [],
    description: `Optimal value: V[${numItems}][${W}] = ${table[numItems][W]}. Items included: ${includedLabels || 'none'}`,
    pseudoLine: 7,
  };
}

export const knapsack01Module: AlgorithmModule<KnapsackInput, KnapsackState> = {
  meta: {
    id: 'knapsack-01',
    name: '0-1 Knapsack',
    description: 'Select items to maximize value within weight capacity',
    path: '/dynamic-programming/knapsack-01',
    complexity: { time: 'O(nW)', space: 'O(nW)' },
  },
  category: 'dynamic-programming',
  inputSchema: {
    fields: [
      { key: 'capacity', label: 'Capacity', type: 'number', required: true, constraints: { min: 1, max: 20 } },
      { key: 'items', label: 'Items (pairs: v,w,v,w,...)', type: 'array', required: true },
    ],
  },
  generateInput: () => ({
    capacity: 8,
    items: [
      { value: 1, weight: 2 },
      { value: 2, weight: 3 },
      { value: 5, weight: 4 },
      { value: 6, weight: 5 },
    ],
  }),
  execute: knapsack01,
  pseudoCode: [
    'for w = 0 to W: V[0][w] = 0',
    'for i = 1 to n:',
    '  for w = 0 to W:',
    '    if weight[i] > w:',
    '      V[i][w] = V[i-1][w]',
    '    else:',
    '      V[i][w] = max(V[i-1][w], v[i] + V[i-1][w-w[i]])',
    'traceback from V[n][W] to find items',
  ],
};
