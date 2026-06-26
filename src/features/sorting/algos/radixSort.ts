import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SortInput = number[];
type SortState = { array: number[]; digit: number; phase: string };

function* radixSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const theme = getCanvasTheme();
  const arr = [...input];
  const n = arr.length;
  if (n === 0) return;

  const max = Math.max(...arr);
  let digit = 1;

  while (Math.floor(max / digit) > 0) {
    yield {
      data: { array: [...arr], digit, phase: 'start' },
      highlights: [],
      description: `Sorting by digit: ${digit} (1s, 10s, 100s...)`,
      pseudoLine: 1,
    };

    // Counting sort for current digit
    const count = new Array(10).fill(0);
    const output = new Array(n).fill(0);

    for (let i = 0; i < n; i++) {
      const d = Math.floor(arr[i] / digit) % 10;
      count[d]++;
    }
    for (let i = 1; i < 10; i++) {
      count[i] += count[i - 1];
    }
    for (let i = n - 1; i >= 0; i--) {
      const d = Math.floor(arr[i] / digit) % 10;
      output[count[d] - 1] = arr[i];
      count[d]--;
    }
    for (let i = 0; i < n; i++) {
      arr[i] = output[i];
    }

    yield {
      data: { array: [...arr], digit, phase: 'sorted' },
      highlights: Array.from({ length: n }, (_, i) => i).map((i) => ({ elements: [i], color: theme.barCompare, label: `Digit ${digit}` })),
      description: `After sorting by digit ${digit}: [${arr.join(', ')}]`,
      pseudoLine: 4,
    };

    digit *= 10;
  }

  yield {
    data: { array: [...arr], digit: 0, phase: 'done' },
    highlights: Array.from({ length: n }, (_, i) => i).map((i) => ({ elements: [i], color: theme.barSorted })),
    description: 'Radix sort complete',
    pseudoLine: 6,
  };
}

export const radixSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'radix-sort',
    name: 'Radix Sort',
    description: 'Non-comparative sort by individual digits (LSD)',
    path: '/sorting/radix-sort',
    complexity: { time: 'O(d(n + k))', space: 'O(n + k)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 30 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 999) + 1),
  execute: radixSort,
  pseudoCode: [
    'for each digit position (1, 10, 100, ...):',
    '  initialize count[0..9] = 0',
    '  count occurrences of each digit',
    '  counting sort by current digit',
    '  copy result back to array',
    'done when all digits processed',
  ],
};
