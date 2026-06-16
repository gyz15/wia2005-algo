import type { AnimationStep, AlgorithmModule } from '@/shared/types';

type SortInput = number[];
type SortState = number[];

function* insertionSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const arr = [...input];
  console.log(arr);
  const n = arr.length;

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;

    yield {
      data: [...arr],
      highlights: [
        { elements: [i], color: '#f59e0b', label: 'Key' },
      ],
      description: `Picked key = ${key} at index ${i}`,
      pseudoLine: 1,
    };

    while (j >= 0 && arr[j] > key) {
      yield {
        data: [...arr],
        highlights: [
          { elements: [j, j + 1], color: '#f59e0b', label: 'Shifting' },
          { elements: [i], color: '#3b82f6', label: 'Key' },
        ],
        description: `Shifting arr[${j}]=${arr[j]} to position ${j + 1}`,
        pseudoLine: 3,
      };
      arr[j + 1] = arr[j];
      j--;
    }

    arr[j + 1] = key;
    yield {
      data: [...arr],
      highlights: [
        { elements: [j + 1], color: '#22c55e', label: 'Inserted' },
      ],
      description: `Inserted key = ${key} at position ${j + 1}`,
      pseudoLine: 5,
    };
  }
}

export const insertionSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'insertion-sort',
    name: 'Insertion Sort',
    description: 'Build sorted array one element at a time',
    path: '/sorting/insertion-sort',
    complexity: { time: 'O(n²)', space: 'O(1)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 50 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1),
  execute: insertionSort,
  pseudoCode: [
    'for i = 1 to n-1:',
    '  key = arr[i]',
    '  j = i - 1',
    '  while j >= 0 and arr[j] > key:',
    '    arr[j+1] = arr[j]',
    '    j = j - 1',
    '  arr[j+1] = key',
    'end for',
  ],
};
