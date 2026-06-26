import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SortInput = number[];
type SortState = { array: number[]; count: number[]; output: number[]; phase: string };

function* countingSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const theme = getCanvasTheme();
  const arr = [...input];
  const n = arr.length;
  if (n === 0) return;

  const max = Math.max(...arr);
  const count = new Array(max + 1).fill(0);
  const output = new Array(n).fill(0);

  // Phase 1: Count occurrences
  for (let i = 0; i < n; i++) {
    count[arr[i]]++;
    yield {
      data: { array: [...arr], count: [...count], output: [...output], phase: 'count' },
      highlights: [
        { elements: [i], color: theme.barCompare, label: 'Counting' },
      ],
      description: `Count: arr[${i}]=${arr[i]} → count[${arr[i]}]=${count[arr[i]]}`,
      pseudoLine: 2,
    };
  }

  // Phase 2: Cumulative sum
  for (let i = 1; i <= max; i++) {
    count[i] += count[i - 1];
    yield {
      data: { array: [...arr], count: [...count], output: [...output], phase: 'cumsum' },
      highlights: [],
      description: `Cumulative: count[${i}] = ${count[i]}`,
      pseudoLine: 4,
    };
  }

  // Phase 3: Build output (iterate backwards for stability)
  for (let i = n - 1; i >= 0; i--) {
    const val = arr[i];
    const pos = count[val] - 1;
    output[pos] = val;
    count[val]--;
    yield {
      data: { array: [...arr], count: [...count], output: [...output], phase: 'output' },
      highlights: [
        { elements: [i], color: theme.barCompare, label: 'Placing' },
      ],
      description: `Place ${val} at output position ${pos}`,
      pseudoLine: 7,
    };
  }

  // Copy output back
  for (let i = 0; i < n; i++) {
    arr[i] = output[i];
  }
  yield {
    data: { array: [...arr], count: [...count], output: [...output], phase: 'done' },
    highlights: Array.from({ length: n }, (_, i) => i).map((i) => ({ elements: [i], color: theme.barSorted })),
    description: 'Counting sort complete',
    pseudoLine: 9,
  };
}

export const countingSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'counting-sort',
    name: 'Counting Sort',
    description: 'Non-comparative sort using key counting',
    path: '/sorting/counting-sort',
    complexity: { time: 'O(n + k)', space: 'O(n + k)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 30 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 15) + 1),
  execute: countingSort,
  pseudoCode: [
    'initialize count array of size max+1 to 0',
    'for i = 0 to n-1: count[arr[i]]++',
    '',
    'for i = 1 to max: count[i] += count[i-1]',
    '',
    'for i = n-1 down to 0:',
    '  pos = count[arr[i]] - 1',
    '  output[pos] = arr[i]; count[arr[i]]--',
    'copy output to arr',
  ],
};
