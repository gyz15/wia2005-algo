import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SelectInput = { array: number[]; k: number };
type SelectState = {
  array: number[];
  lo: number;
  hi: number;
  pivotIdx: number;
  pivotVal: number;
  k: number;
  partitionResult: { less: number[]; equal: number[]; greater: number[] } | null;
  result: number | null;
};

function* randomizedSelect(input: SelectInput): Generator<AnimationStep<SelectState>> {
  const theme = getCanvasTheme();
  const array = [...input.array];
  const k = Math.max(1, Math.min(input.k, array.length));

  // Use iterative approach with explicit stack to yield steps
  let lo = 0;
  let hi = array.length - 1;
  let currentK = k;

  yield {
    data: { array: [...array], lo, hi, pivotIdx: -1, pivotVal: -1, k: currentK, partitionResult: null, result: null },
    highlights: [
      { elements: range(lo, hi), color: theme.barDefault, label: 'Full array' },
    ],
    description: `Find the ${ordinal(currentK)} smallest element in [${array.join(', ')}]`,
    pseudoLine: 0,
  };

  while (lo < hi) {
    // Pick random pivot in [lo, hi]
    const pivotIdx = lo + Math.floor(Math.random() * (hi - lo + 1));
    const pivotVal = array[pivotIdx];

    yield {
      data: { array: [...array], lo, hi, pivotIdx, pivotVal, k: currentK, partitionResult: null, result: null },
      highlights: [
        { elements: range(lo, hi), color: theme.barCompare, label: 'Current range' },
        { elements: [pivotIdx], color: theme.barPivot, label: `pivot = ${pivotVal}` },
      ],
      description: `Choose pivot: array[${pivotIdx}] = ${pivotVal}`,
      pseudoLine: 1,
    };

    // Partition into less, equal, greater (by value, not index)
    const less: number[] = [];
    const equal: number[] = [];
    const greater: number[] = [];

    for (let i = lo; i <= hi; i++) {
      if (array[i] < pivotVal) less.push(array[i]);
      else if (array[i] === pivotVal) equal.push(array[i]);
      else greater.push(array[i]);
    }

    yield {
      data: { array: [...array], lo, hi, pivotIdx, pivotVal, k: currentK, partitionResult: { less, equal, greater }, result: null },
      highlights: [
        { elements: range(lo, hi), color: theme.barDefault, label: 'Partitioning' },
        { elements: [pivotIdx], color: theme.barPivot, label: 'pivot' },
      ],
      description: `Partition: less=[${less.join(',')}] | equal=[${equal.join(',')}] | greater=[${greater.join(',')}]`,
      pseudoLine: 2,
      annotation: { text: `less: ${less.length} | equal: ${equal.length} | greater: ${greater.length}`, position: { x: 0.5, y: 0.1 } },
    };

    const lessCount = less.length;
    const equalCount = equal.length;
    const pivotRank = lessCount + 1; // rank of pivot in the subarray

    // Rearrange array[lo..hi] = less + equal + greater
    let idx = lo;
    for (const v of less) array[idx++] = v;
    for (const v of equal) array[idx++] = v;
    for (const v of greater) array[idx++] = v;

    // After rearrangement, pivot value is now at lo + lessCount
    const newPivotIdx = lo + lessCount;

    yield {
      data: { array: [...array], lo, hi, pivotIdx: newPivotIdx, pivotVal, k: currentK, partitionResult: { less, equal, greater }, result: null },
      highlights: [
        { elements: range(lo, lo + lessCount - 1), color: theme.barCompare, label: 'less' },
        { elements: range(lo + lessCount, lo + lessCount + equalCount - 1), color: theme.barPivot, label: 'equal' },
        { elements: range(lo + lessCount + equalCount, hi), color: theme.barSorted, label: 'greater' },
      ],
      description: `Rearranged. pivotRank = ${pivotRank}. Looking for k = ${currentK}`,
      pseudoLine: 3,
    };

    if (currentK >= pivotRank && currentK < pivotRank + equalCount) {
      // k falls in equal partition
      const resultIdx = lo + lessCount;
      yield {
        data: { array: [...array], lo, hi, pivotIdx: resultIdx, pivotVal, k: currentK, partitionResult: { less, equal, greater }, result: pivotVal },
        highlights: [
          { elements: [resultIdx], color: theme.barSorted, label: `Result: ${pivotVal}` },
        ],
        description: `k = ${currentK} falls in equal partition. The ${ordinal(k)} smallest element is ${pivotVal}!`,
        pseudoLine: 4,
      };
      return;
    }

    if (currentK < pivotRank) {
      // Recurse on less (left part)
      yield {
        data: { array: [...array], lo, hi, pivotIdx: newPivotIdx, pivotVal, k: currentK, partitionResult: { less, equal, greater }, result: null },
        highlights: [
          { elements: range(lo, lo + lessCount - 1), color: theme.barCompare, label: 'Recurse left' },
        ],
        description: `k = ${currentK} < pivotRank = ${pivotRank}. Recurse on left part.`,
        pseudoLine: 5,
      };
      hi = lo + lessCount - 1;
    } else {
      // Recurse on greater (right part) with adjusted k
      const newK = currentK - lessCount - equalCount;
      yield {
        data: { array: [...array], lo, hi, pivotIdx: newPivotIdx, pivotVal, k: currentK, partitionResult: { less, equal, greater }, result: null },
        highlights: [
          { elements: range(lo + lessCount + equalCount, hi), color: theme.barSorted, label: 'Recurse right' },
        ],
        description: `k = ${currentK} > pivotRank + equal - 1. Recurse on right with k = ${newK}`,
        pseudoLine: 6,
      };
      lo = lo + lessCount + equalCount;
      currentK = newK;
    }
  }

  // lo == hi, base case
  yield {
    data: { array: [...array], lo, hi, pivotIdx: lo, pivotVal: array[lo], k: currentK, partitionResult: null, result: array[lo] },
    highlights: [
      { elements: [lo], color: theme.barSorted, label: `Result: ${array[lo]}` },
    ],
    description: `Base case reached. The ${ordinal(k)} smallest element is ${array[lo]}.`,
    pseudoLine: 0,
  };
}

function range(lo: number, hi: number): number[] {
  if (lo > hi) return [];
  return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

export const randomizedSelectModule: AlgorithmModule<SelectInput, SelectState> = {
  meta: {
    id: 'randomized-select',
    name: 'Randomized Select',
    description: 'Find the k-th smallest element in expected linear time',
    path: '/searching/randomized-select',
    complexity: { time: 'O(n) expected', space: 'O(log n)' },
  },
  category: 'searching',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 30 } },
      { key: 'k', label: 'k (find k-th smallest)', type: 'number', required: true, constraints: { min: 1 } },
    ],
  },
  generateInput: () => {
    const array = Array.from({ length: 8 }, () => Math.floor(Math.random() * 50) + 1);
    const k = Math.floor(Math.random() * array.length) + 1;
    return { array, k };
  },
  execute: randomizedSelect,
  pseudoCode: [
    'if lo == hi: return array[lo]',
    'pivotIdx = random(lo, hi)',
    'partition around pivot',
    'pivotRank = lessCount + 1',
    'if k falls in equal: return pivot',
    'if k < pivotRank: recurse on left',
    'else: recurse on right with k - pivotRank',
  ],
};
