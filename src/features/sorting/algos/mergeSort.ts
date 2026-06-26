import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SortInput = number[];
type SortState = { array: number[]; aux?: number[]; lo?: number; hi?: number; mid?: number };

function* mergeSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const theme = getCanvasTheme();
  const arr = [...input];
  const aux = [...arr];
  yield* mergeSortImpl(arr, aux, 0, arr.length - 1, theme);
  yield {
    data: { array: [...arr] },
    highlights: [
      { elements: Array.from({ length: arr.length }, (_, i) => i), color: theme.barSorted, label: 'Sorted' },
    ],
    description: 'Array fully sorted',
    pseudoLine: 0,
  };
}

function* mergeSortImpl(
  arr: number[],
  aux: number[],
  lo: number,
  hi: number,
  theme: ReturnType<typeof getCanvasTheme>
): Generator<AnimationStep<SortState>> {
  if (lo >= hi) return;

  const mid = Math.floor((lo + hi) / 2);

  yield {
    data: { array: [...arr], lo, hi, mid },
    highlights: [
      { elements: Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), color: theme.barCompare, label: 'Dividing' },
    ],
    description: `Dividing range [${lo}, ${hi}] at mid = ${mid}`,
    pseudoLine: 0,
  };

  yield* mergeSortImpl(arr, aux, lo, mid, theme);
  yield* mergeSortImpl(arr, aux, mid + 1, hi, theme);
  yield* merge(arr, aux, lo, mid, hi, theme);
}

function* merge(
  arr: number[],
  aux: number[],
  lo: number,
  mid: number,
  hi: number,
  theme: ReturnType<typeof getCanvasTheme>
): Generator<AnimationStep<SortState>> {
  for (let k = lo; k <= hi; k++) {
    aux[k] = arr[k];
  }

  yield {
    data: { array: [...arr], aux: [...aux], lo, mid, hi },
    highlights: [
      { elements: Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), color: theme.barCompare, label: 'Merging' },
    ],
    description: `Merging ranges [${lo}, ${mid}] and [${mid + 1}, ${hi}]`,
    pseudoLine: 2,
  };

  let i = lo;
  let j = mid + 1;

  for (let k = lo; k <= hi; k++) {
    if (i > mid) {
      arr[k] = aux[j++];
    } else if (j > hi) {
      arr[k] = aux[i++];
    } else if (aux[j] < aux[i]) {
      arr[k] = aux[j++];
    } else {
      arr[k] = aux[i++];
    }

    yield {
      data: { array: [...arr], aux: [...aux], lo, mid, hi },
      highlights: [
        { elements: [k], color: theme.barSwap, label: 'Merged' },
      ],
      description: `Placed ${arr[k]} at position ${k}`,
      pseudoLine: 5,
    };
  }
}

export const mergeSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'merge-sort',
    name: 'Merge Sort',
    description: 'Divide and conquer recursive sort',
    path: '/sorting/merge-sort',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 50 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1),
  execute: mergeSort,
  pseudoCode: [
    'function mergeSort(arr, lo, hi):',
    '  if lo >= hi: return',
    '  mid = (lo + hi) / 2',
    '  mergeSort(arr, lo, mid)',
    '  mergeSort(arr, mid+1, hi)',
    '  merge(arr, lo, mid, hi)',
    '',
    'function merge(arr, lo, mid, hi):',
    '  copy arr[lo..hi] to aux[lo..hi]',
    '  i = lo, j = mid+1',
    '  for k = lo to hi:',
    '    if i > mid:         arr[k] = aux[j++]',
    '    else if j > hi:     arr[k] = aux[i++]',
    '    else if aux[j]<aux[i]: arr[k] = aux[j++]',
    '    else:               arr[k] = aux[i++]',
  ],
};
