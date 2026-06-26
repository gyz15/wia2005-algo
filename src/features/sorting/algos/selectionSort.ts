import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SortInput = number[];
type SortState = number[];

function* selectionSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const theme = getCanvasTheme();
  const arr = [...input];
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;

    yield {
      data: [...arr],
      highlights: [
        { elements: [i], color: theme.barSorted, label: 'Position' },
      ],
      description: `Finding minimum for position ${i}`,
      pseudoLine: 1,
    };

    for (let j = i + 1; j < n; j++) {
      yield {
        data: [...arr],
        highlights: [
          { elements: [j], color: theme.barCompare, label: 'Checking' },
          { elements: [minIdx], color: theme.barSwap, label: 'Current min' },
        ],
        description: `Comparing arr[${j}]=${arr[j]} with current min arr[${minIdx}]=${arr[minIdx]}`,
        pseudoLine: 3,
      };

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        yield {
          data: [...arr],
          highlights: [
            { elements: [minIdx], color: theme.barSwap, label: 'New min' },
          ],
          description: `New minimum found: arr[${minIdx}]=${arr[minIdx]}`,
          pseudoLine: 4,
        };
      }
    }

    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      yield {
        data: [...arr],
        highlights: [
          { elements: [i, minIdx], color: theme.barPivot, label: 'Swapped' },
        ],
        description: `Swapped arr[${i}]=${arr[i]} and arr[${minIdx}]=${arr[minIdx]}`,
        pseudoLine: 6,
      };
    }
  }
}

export const selectionSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'selection-sort',
    name: 'Selection Sort',
    description: 'Find minimum and place',
    path: '/sorting/selection-sort',
    complexity: { time: 'O(n²)', space: 'O(1)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 50 } },
    ],
  },
  generateInput: () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1),
  execute: selectionSort,
  pseudoCode: [
    'for i = 0 to n-2:',
    '  minIdx = i',
    '  for j = i+1 to n-1:',
    '    if arr[j] < arr[minIdx]:',
    '      minIdx = j',
    '  swap(arr[i], arr[minIdx])',
    'end for',
  ],
};
