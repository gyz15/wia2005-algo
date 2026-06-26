import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SortInput = number[];
type SortState = {
  array: number[];
  lo?: number;
  hi?: number;
  pivotIdx?: number;
  pivotValue?: number;
};

function* quickSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const theme = getCanvasTheme();
  const arr = [...input];
  yield* quickSortImpl(arr, 0, arr.length - 1, theme);
  yield {
    data: { array: [...arr] },
    highlights: [
      { elements: Array.from({ length: arr.length }, (_, i) => i), color: theme.barSorted, label: 'Sorted' },
    ],
    description: 'Array fully sorted',
    pseudoLine: 0,
  };
}

function* quickSortImpl(
  arr: number[],
  lo: number,
  hi: number,
  theme: ReturnType<typeof getCanvasTheme>
): Generator<AnimationStep<SortState>> {
  if (lo >= hi) return;

  const pivotGen = partition(arr, lo, hi, theme);
  let result = pivotGen.next();

  while (!result.done) {
    yield result.value;
    result = pivotGen.next();
  }

  const pivotIdx = result.value;

  yield* quickSortImpl(arr, lo, pivotIdx - 1, theme);
  yield* quickSortImpl(arr, pivotIdx + 1, hi, theme);
}

function* partition(
  arr: number[],
  lo: number,
  hi: number,
  theme: ReturnType<typeof getCanvasTheme>
): Generator<AnimationStep<SortState>, number> {
  const pivot = arr[hi];
  let i = lo - 1;

  yield {
    data: { array: [...arr], lo, hi, pivotValue: pivot, pivotIdx: hi },
    highlights: [
      { elements: [hi], color: theme.barSorted, label: `Pivot = ${pivot}` },
    ],
    description: `Chose pivot = ${pivot} at index ${hi}`,
    pseudoLine: 0,
  };

  for (let j = lo; j < hi; j++) {
    yield {
      data: { array: [...arr], lo, hi, pivotValue: pivot, pivotIdx: hi },
      highlights: [
        { elements: [j, hi], color: theme.barCompare, label: 'Comparing' },
        ...(i >= lo ? [{ elements: [i], color: theme.barPivot, label: 'Partition boundary' }] : []),
      ],
      description: `Comparing arr[${j}]=${arr[j]} with pivot = ${pivot}`,
      pseudoLine: 2,
    };

    if (arr[j] < pivot) {
      i++;
      if (i !== j) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        yield {
          data: { array: [...arr], lo, hi, pivotValue: pivot, pivotIdx: hi },
          highlights: [
            { elements: [i, j], color: theme.barSwap, label: 'Swapped' },
          ],
          description: `Swapped arr[${i}]=${arr[i]} and arr[${j}]=${arr[j]}`,
          pseudoLine: 3,
        };
      }
    }
  }

  [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];

  yield {
    data: { array: [...arr], lo, hi, pivotIdx: i + 1, pivotValue: pivot },
    highlights: [
      { elements: [i + 1], color: theme.barSwap, label: 'Pivot placed' },
    ],
    description: `Pivot ${pivot} placed at final position ${i + 1}`,
    pseudoLine: 6,
  };

  return i + 1;
}

export const quickSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'quick-sort',
    name: 'Quick Sort',
    description: 'Partition-based divide and conquer',
    path: '/sorting/quick-sort',
    complexity: { time: 'O(n log n)', space: 'O(log n)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 50 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1),
  execute: quickSort,
  pseudoCode: [
    'function quickSort(arr, lo, hi):',
    '  if lo >= hi: return',
    '  p = partition(arr, lo, hi)',
    '  quickSort(arr, lo, p-1)',
    '  quickSort(arr, p+1, hi)',
    '',
    'function partition(arr, lo, hi):',
    '  pivot = arr[hi]',
    '  i = lo - 1',
    '  for j = lo to hi-1:',
    '    if arr[j] < pivot:',
    '      i++',
    '      swap(arr[i], arr[j])',
    '  swap(arr[i+1], arr[hi])',
    '  return i + 1',
  ],
};
