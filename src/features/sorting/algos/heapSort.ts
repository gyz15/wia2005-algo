import type { AnimationStep, AlgorithmModule } from '@/shared/types';

type SortInput = number[];
type SortState = {
  array: number[];
  heapSize: number;
  heapified?: number;
};

function* heapSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const arr = [...input];
  const n = arr.length;

  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(arr, n, i);
  }

  yield {
    data: { array: [...arr], heapSize: n },
    highlights: [
      { elements: Array.from({ length: n }, (_, i) => i), color: '#a855f7', label: 'Max heap built' },
    ],
    description: 'Max heap built',
    pseudoLine: 2,
  };

  // Extract elements
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    yield {
      data: { array: [...arr], heapSize: i },
      highlights: [
        { elements: [0, i], color: '#22c55e', label: 'Swapped root' },
        { elements: [i], color: '#3b82f6', label: 'Sorted' },
      ],
      description: `Moved max (${arr[i]}) to end, shrinking heap`,
      pseudoLine: 5,
    };

    yield* heapify(arr, i, 0);
  }
}

function* heapify(
  arr: number[],
  n: number,
  i: number
): Generator<AnimationStep<SortState>> {
  let largest = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;

  yield {
    data: { array: [...arr], heapSize: n, heapified: i },
    highlights: [
      { elements: [i], color: '#f59e0b', label: 'Heapifying' },
      ...(left < n ? [{ elements: [left], color: '#a855f7', label: 'Left child' }] : []),
      ...(right < n ? [{ elements: [right], color: '#a855f7', label: 'Right child' }] : []),
    ],
    description: `Heapifying node ${i}: arr[${i}]=${arr[i]}`,
    pseudoLine: 0,
  };

  if (left < n && arr[left] > arr[largest]) {
    largest = left;
  }
  if (right < n && arr[right] > arr[largest]) {
    largest = right;
  }

  if (largest !== i) {
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    yield {
      data: { array: [...arr], heapSize: n, heapified: i },
      highlights: [
        { elements: [i, largest], color: '#22c55e', label: 'Swapped' },
      ],
      description: `Swapped arr[${i}]=${arr[i]} with largest child arr[${largest}]=${arr[largest]}`,
      pseudoLine: 0,
    };
    yield* heapify(arr, n, largest);
  }
}

export const heapSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'heap-sort',
    name: 'Heap Sort',
    description: 'Binary heap based sort',
    path: '/sorting/heap-sort',
    complexity: { time: 'O(n log n)', space: 'O(1)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 50 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1),
  execute: heapSort,
  pseudoCode: [
    'function heapSort(arr):',
    '  for i = n/2 - 1 downto 0:',
    '    heapify(arr, n, i)',
    '  for i = n-1 downto 1:',
    '    swap(arr[0], arr[i])',
    '    heapify(arr, i, 0)',
    '',
    'function heapify(arr, n, i):',
    '  largest = i',
    '  left = 2*i + 1',
    '  right = 2*i + 2',
    '  if left < n and arr[left] > arr[largest]:',
    '    largest = left',
    '  if right < n and arr[right] > arr[largest]:',
    '    largest = right',
    '  if largest != i:',
    '    swap(arr[i], arr[largest])',
    '    heapify(arr, n, largest)',
  ],
};
