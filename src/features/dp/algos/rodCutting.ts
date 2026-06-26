import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

export type RodInput = { n: number; prices: number[] };

export type RodState = {
  n: number;
  prices: number[];
  revenue: (number | null)[];
  cuts: (number | null)[];
  computing: number;
  trying: number;
  bestSoFar: number;
  comparing: number[];
};

function* rodCutting(input: RodInput): Generator<AnimationStep<RodState>> {
  const theme = getCanvasTheme();
  const { n, prices } = input;

  const revenue: (number | null)[] = Array(n + 1).fill(null);
  const cuts: (number | null)[] = Array(n + 1).fill(null);

  // Base case
  revenue[0] = 0;
  cuts[0] = 0;

  yield {
    data: { n, prices, revenue: [...revenue], cuts: [...cuts], computing: 0, trying: 0, bestSoFar: 0, comparing: [] },
    highlights: [],
    description: `Base case: r[0] = 0 (no revenue for rod of length 0)`,
    pseudoLine: 0,
  };

  // Fill tables bottom-up
  for (let i = 1; i <= n; i++) {
    let best = -Infinity;

    yield {
      data: { n, prices, revenue: [...revenue], cuts: [...cuts], computing: i, trying: 0, bestSoFar: best, comparing: [] },
      highlights: [],
      description: `Solving subproblem for rod length ${i}`,
      pseudoLine: 1,
    };

    for (let j = 1; j <= i; j++) {
      const cutValue = prices[j] + (revenue[i - j] ?? 0);

      yield {
        data: { n, prices, revenue: [...revenue], cuts: [...cuts], computing: i, trying: j, bestSoFar: best, comparing: [i - j] },
        highlights: [
          { elements: [j], color: theme.barCompare, label: `Cut ${j}` },
        ],
        description: `Trying cut ${j}: p[${j}]=${prices[j]} + r[${i - j}]=${revenue[i - j] ?? 0} = ${cutValue}`,
        pseudoLine: 4,
      };

      if (cutValue > best) {
        best = cutValue;
        yield {
          data: { n, prices, revenue: [...revenue], cuts: [...cuts], computing: i, trying: j, bestSoFar: best, comparing: [] },
          highlights: [
            { elements: [j], color: theme.barSwap, label: 'New best' },
          ],
          description: `New best for length ${i}: ${best} (cut at ${j})`,
          pseudoLine: 4,
        };
      }
    }

    revenue[i] = best;
    // Find the cut that achieved the best
    let bestCut = i;
    for (let j = 1; j <= i; j++) {
      if (prices[j] + (revenue[i - j] ?? 0) === best) {
        bestCut = j;
        break;
      }
    }
    cuts[i] = bestCut;

    yield {
      data: { n, prices, revenue: [...revenue], cuts: [...cuts], computing: i, trying: 0, bestSoFar: best, comparing: [] },
      highlights: [
        { elements: [i], color: theme.barSorted, label: 'Solved' },
      ],
      description: `r[${i}] = ${best}, s[${i}] = ${bestCut}`,
      pseudoLine: 5,
    };
  }

  // Final result
  yield {
    data: { n, prices, revenue: [...revenue], cuts: [...cuts], computing: 0, trying: 0, bestSoFar: revenue[n] ?? 0, comparing: [] },
    highlights: [
      { elements: [n], color: theme.barSwap, label: 'Result' },
    ],
    description: `Maximum revenue for rod length ${n}: ${revenue[n]}`,
    pseudoLine: 6,
  };
}

export const rodCuttingModule: AlgorithmModule<RodInput, RodState> = {
  meta: {
    id: 'rod-cutting',
    name: 'Rod Cutting',
    description: 'Find optimal way to cut a rod to maximize revenue',
    path: '/dynamic-programming/rod-cutting',
    complexity: { time: 'O(n²)', space: 'O(n)' },
  },
  category: 'dynamic-programming',
  inputSchema: {
    fields: [
      { key: 'n', label: 'Rod Length', type: 'number', required: true, constraints: { min: 1, max: 15 } },
      { key: 'prices', label: 'Prices (comma-separated, index 0 = price for length 0)', type: 'array', required: true },
    ],
  },
  generateInput: () => ({ n: 8, prices: [0, 1, 5, 8, 9, 10, 17, 17, 20] }),
  execute: rodCutting,
  pseudoCode: [
    'r[0] = 0',
    'for i = 1 to n:',
    '  best = -∞',
    '  for j = 1 to i:',
    '    best = max(best, p[j] + r[i-j])',
    '  r[i] = best, s[i] = best cut',
    'return r[n]',
  ],
};
