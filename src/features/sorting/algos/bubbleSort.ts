import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SortInput = number[];
type SortState = number[];

function* bubbleSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const theme = getCanvasTheme();
  const arr = [...input];
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      yield {
        data: [...arr],
        highlights: [
          { elements: [j, j + 1], color: theme.barCompare, label: 'Comparing' },
        ],
        description: `Comparing arr[${j}]=${arr[j]} and arr[${j + 1}]=${arr[j + 1]}`,
        pseudoLine: 3,
      };

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        yield {
          data: [...arr],
          highlights: [
            { elements: [j, j + 1], color: theme.barSwap, label: 'Swapped' },
          ],
          description: `Swapped ${arr[j]} and ${arr[j + 1]}`,
          pseudoLine: 4,
        };
      }
    }

    yield {
      data: [...arr],
      highlights: [
        { elements: [n - i - 1], color: theme.barSorted, label: 'Sorted' },
      ],
      description: `Element ${arr[n - i - 1]} is now in correct position`,
      pseudoLine: 6,
    };
  }
}

export const bubbleSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'bubble-sort',
    name: 'Bubble Sort',
    description: 'Simple comparison-based sort',
    path: '/sorting/bubble-sort',
    complexity: { time: 'O(n²)', space: 'O(1)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 50 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1),
  execute: bubbleSort,
  pseudoCode: [
    'for i = 0 to n-2:',
    '  for j = 0 to n-i-2:',
    '    if arr[j] > arr[j+1]:',
    '      swap(arr[j], arr[j+1])',
    '    end if',
    '  end for',
    'end for',
  ],
};
