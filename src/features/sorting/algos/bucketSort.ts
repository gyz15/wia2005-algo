import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SortInput = number[];
type SortState = { array: number[]; buckets: number[][]; phase: string; currentBucket: number };

function* bucketSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const theme = getCanvasTheme();
  const arr = [...input];
  const n = arr.length;
  if (n === 0) return;

  const max = Math.max(...arr);
  const min = Math.min(...arr);
  const range = max - min || 1;
  const bucketCount = Math.min(10, n);
  const buckets: number[][] = Array.from({ length: bucketCount }, () => []);

  // Phase 1: Distribute into buckets
  for (let i = 0; i < n; i++) {
    const idx = Math.min(Math.floor(((arr[i] - min) / range) * (bucketCount - 1)), bucketCount - 1);
    buckets[idx].push(arr[i]);
    yield {
      data: { array: [...arr], buckets: buckets.map((b) => [...b]), phase: 'distribute', currentBucket: idx },
      highlights: [
        { elements: [i], color: theme.barCompare, label: `Bucket ${idx}` },
      ],
      description: `Distribute ${arr[i]} → bucket ${idx}`,
      pseudoLine: 2,
    };
  }

  // Phase 2: Sort each bucket (insertion sort)
  for (let b = 0; b < bucketCount; b++) {
    if (buckets[b].length <= 1) continue;
    // Simple insertion sort within bucket
    for (let i = 1; i < buckets[b].length; i++) {
      const key = buckets[b][i];
      let j = i - 1;
      while (j >= 0 && buckets[b][j] > key) {
        buckets[b][j + 1] = buckets[b][j];
        j--;
      }
      buckets[b][j + 1] = key;
    }
    yield {
      data: { array: [...arr], buckets: buckets.map((b) => [...b]), phase: 'sort', currentBucket: b },
      highlights: [],
      description: `Sorted bucket ${b}: [${buckets[b].join(', ')}]`,
      pseudoLine: 4,
    };
  }

  // Phase 3: Concatenate buckets
  let idx = 0;
  for (let b = 0; b < bucketCount; b++) {
    for (const val of buckets[b]) {
      arr[idx++] = val;
    }
    yield {
      data: { array: [...arr], buckets: buckets.map((bk) => [...bk]), phase: 'concat', currentBucket: b },
      highlights: [],
      description: `Concatenated bucket ${b}`,
      pseudoLine: 6,
    };
  }

  yield {
    data: { array: [...arr], buckets: buckets.map((b) => [...b]), phase: 'done', currentBucket: -1 },
    highlights: Array.from({ length: n }, (_, i) => i).map((i) => ({ elements: [i], color: theme.barSorted })),
    description: 'Bucket sort complete',
    pseudoLine: 7,
  };
}

export const bucketSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'bucket-sort',
    name: 'Bucket Sort',
    description: 'Distribute into buckets, sort each, concatenate',
    path: '/sorting/bucket-sort',
    complexity: { time: 'O(n) avg', space: 'O(n + k)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 30 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1),
  execute: bucketSort,
  pseudoCode: [
    'create k empty buckets',
    'for each element: place in bucket based on value',
    '',
    'for each bucket: sort (insertion sort)',
    '',
    'concatenate all buckets into array',
    'done',
  ],
};
