import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

export type FibInput = { n: number };

export type FibState = {
  n: number;
  memo: (number | null)[];
  computing: number | null;
  dependencies: number[];
};

function* fibonacci(input: FibInput): Generator<AnimationStep<FibState>> {
  const theme = getCanvasTheme();
  const { n } = input;

  const memo: (number | null)[] = Array(n + 1).fill(null);

  // Base case: memo[0] = 0
  memo[0] = 0;
  yield {
    data: { n, memo: [...memo], computing: 0, dependencies: [] },
    highlights: [],
    description: `Base case: fib(0) = 0`,
    pseudoLine: 0,
  };

  if (n >= 1) {
    // Base case: memo[1] = 1
    memo[1] = 1;
    yield {
      data: { n, memo: [...memo], computing: 1, dependencies: [] },
      highlights: [],
      description: `Base case: fib(1) = 1`,
      pseudoLine: 0,
    };
  }

  // Fill table bottom-up
  for (let i = 2; i <= n; i++) {
    // Show computation — highlight dependencies before writing result
    yield {
      data: { n, memo: [...memo], computing: i, dependencies: [i - 1, i - 2] },
      highlights: [
        { elements: [i - 1, i - 2], color: theme.barCompare, label: 'Reading' },
      ],
      description: `Computing fib(${i}) = fib(${i - 1}) + fib(${i - 2}) = ${memo[i - 1]} + ${memo[i - 2]} = ${(memo[i - 1] ?? 0) + (memo[i - 2] ?? 0)}`,
      pseudoLine: 2,
    };

    memo[i] = (memo[i - 1] ?? 0) + (memo[i - 2] ?? 0);

    yield {
      data: { n, memo: [...memo], computing: i, dependencies: [] },
      highlights: [
        { elements: [i], color: theme.barSorted, label: 'Computed' },
      ],
      description: `memo[${i}] = ${memo[i]}`,
      pseudoLine: 2,
    };
  }

  // Final result
  yield {
    data: { n, memo: [...memo], computing: null, dependencies: [] },
    highlights: [
      { elements: [n], color: theme.barSwap, label: 'Result' },
    ],
    description: `fib(${n}) = ${memo[n]}`,
    pseudoLine: 3,
  };
}

export const fibonacciModule: AlgorithmModule<FibInput, FibState> = {
  meta: {
    id: 'fibonacci',
    name: 'Fibonacci (DP)',
    description: 'Fibonacci number using bottom-up dynamic programming',
    path: '/dynamic-programming/fibonacci',
    complexity: { time: 'O(n)', space: 'O(n)' },
  },
  category: 'dynamic-programming',
  inputSchema: {
    fields: [
      { key: 'n', label: 'n (Fibonacci number)', type: 'number', required: true, constraints: { min: 1, max: 20 } },
    ],
  },
  generateInput: () => ({ n: 8 }),
  execute: fibonacci,
  pseudoCode: [
    'memo[0] = 0, memo[1] = 1',
    'for i = 2 to n:',
    '  memo[i] = memo[i-1] + memo[i-2]',
    'return memo[n]',
  ],
};
