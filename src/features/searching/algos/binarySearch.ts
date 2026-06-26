import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SearchInput = { array: number[]; target: number };
type SearchState = {
  array: number[];
  lo: number;
  hi: number;
  mid: number;
  target: number;
  found: number | null;
};

function* binarySearch(input: SearchInput): Generator<AnimationStep<SearchState>> {
  const theme = getCanvasTheme();
  const array = [...input.array].sort((a, b) => a - b);
  const target = input.target;
  const n = array.length;

  let lo = 0;
  let hi = n - 1;

  yield {
    data: { array, lo, hi, mid: -1, target, found: null },
    highlights: [
      { elements: Array.from({ length: n }, (_, i) => i), color: theme.barDefault, label: 'Search range' },
    ],
    description: `Searching for ${target} in sorted array [${array.join(', ')}]`,
    pseudoLine: 0,
  };

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);

    yield {
      data: { array, lo, hi, mid, target, found: null },
      highlights: [
        { elements: range(lo, hi), color: theme.barCompare, label: 'Search range [lo..hi]' },
        { elements: [mid], color: theme.barPivot, label: 'mid' },
      ],
      description: `Checking mid = floor((${lo} + ${hi}) / 2) = ${mid}, array[${mid}] = ${array[mid]}`,
      pseudoLine: 2,
    };

    if (array[mid] === target) {
      yield {
        data: { array, lo, hi, mid, target, found: mid },
        highlights: [
          { elements: [mid], color: theme.barSorted, label: 'Found!' },
        ],
        description: `Found ${target} at index ${mid}!`,
        pseudoLine: 3,
      };
      return;
    }

    if (target < array[mid]) {
      yield {
        data: { array, lo, hi, mid, target, found: null },
        highlights: [
          { elements: [mid], color: theme.barSwap, label: `${array[mid]} > ${target}` },
          { elements: range(mid, hi), color: theme.barDefault + '44', label: 'Discard right half' },
        ],
        description: `${target} < ${array[mid]}, so search left half: hi = ${mid} - 1 = ${mid - 1}`,
        pseudoLine: 4,
      };
      hi = mid - 1;
    } else {
      yield {
        data: { array, lo, hi, mid, target, found: null },
        highlights: [
          { elements: [mid], color: theme.barSwap, label: `${array[mid]} < ${target}` },
          { elements: range(lo, mid), color: theme.barDefault + '44', label: 'Discard left half' },
        ],
        description: `${target} > ${array[mid]}, so search right half: lo = ${mid} + 1 = ${mid + 1}`,
        pseudoLine: 5,
      };
      lo = mid + 1;
    }
  }

  yield {
    data: { array, lo, hi, mid: -1, target, found: -1 },
    highlights: [],
    description: `${target} not found in the array.`,
    pseudoLine: 6,
  };
}

function range(lo: number, hi: number): number[] {
  if (lo > hi) return [];
  return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
}

export const binarySearchModule: AlgorithmModule<SearchInput, SearchState> = {
  meta: {
    id: 'binary-search',
    name: 'Binary Search',
    description: 'Efficiently search a sorted array by halving the search space each step',
    path: '/searching/binary-search',
    complexity: { time: 'O(log n)', space: 'O(1)' },
  },
  category: 'searching',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Sorted Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 30 } },
      { key: 'target', label: 'Target', type: 'number', required: true },
    ],
  },
  generateInput: () => {
    const arr = Array.from({ length: 10 }, () => Math.floor(Math.random() * 100) + 1);
    arr.sort((a, b) => a - b);
    const target = arr[Math.floor(Math.random() * arr.length)];
    return { array: arr, target };
  },
  execute: binarySearch,
  pseudoCode: [
    'lo = 0, hi = n-1',
    'while lo <= hi:',
    '  mid = floor((lo + hi) / 2)',
    '  if array[mid] == target: return mid',
    '  if target < array[mid]: hi = mid - 1',
    '  else: lo = mid + 1',
    'return -1 (not found)',
  ],
};
