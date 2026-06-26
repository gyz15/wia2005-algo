import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type SortInput = number[];
type SortState = number[];

function* shellSort(input: SortInput): Generator<AnimationStep<SortState>> {
  const theme = getCanvasTheme();
  const arr = [...input];
  const n = arr.length;

  // Gap sequence: floor(n/2), floor(n/4), ..., 1
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    yield {
      data: [...arr],
      highlights: [],
      description: `Gap = ${gap}: performing gapped insertion sort`,
      pseudoLine: 1,
    };

    for (let i = gap; i < n; i++) {
      const key = arr[i];
      let j = i;

      yield {
        data: [...arr],
        highlights: [
          { elements: [i], color: theme.barCompare, label: 'Key' },
          { elements: [i - gap], color: theme.barPivot, label: 'Compare (gap)' },
        ],
        description: `Gap=${gap}: comparing arr[${i}]=${arr[i]} with arr[${i - gap}]=${arr[i - gap]}`,
        pseudoLine: 4,
      };

      while (j >= gap && arr[j - gap] > key) {
        yield {
          data: [...arr],
          highlights: [
            { elements: [j, j - gap], color: theme.barSwap, label: 'Shifting' },
          ],
          description: `Gap=${gap}: shifting arr[${j - gap}]=${arr[j - gap]} to position ${j}`,
          pseudoLine: 5,
        };
        arr[j] = arr[j - gap];
        j -= gap;
      }

      arr[j] = key;
      yield {
        data: [...arr],
        highlights: [
          { elements: [j], color: theme.barSorted, label: 'Placed' },
        ],
        description: `Gap=${gap}: placed key=${key} at position ${j}`,
        pseudoLine: 7,
      };
    }
  }

  yield {
    data: [...arr],
    highlights: Array.from({ length: n }, (_, i) => i).map((i) => ({ elements: [i], color: theme.barSorted })),
    description: 'Shell sort complete (gap=1 pass finished)',
    pseudoLine: 9,
  };
}

export const shellSortModule: AlgorithmModule<SortInput, SortState> = {
  meta: {
    id: 'shell-sort',
    name: 'Shell Sort',
    description: 'Generalized insertion sort with decreasing gap',
    path: '/sorting/shell-sort',
    complexity: { time: 'O(n log² n)', space: 'O(1)' },
  },
  category: 'sorting',
  inputSchema: {
    fields: [
      { key: 'array', label: 'Array', type: 'array', required: true, constraints: { minLength: 2, maxLength: 50 } },
    ],
  },
  generateInput: () => Array.from({ length: 14 }, () => Math.floor(Math.random() * 100) + 1),
  execute: shellSort,
  pseudoCode: [
    'for gap = floor(n/2) down to 1:',
    '  for i = gap to n-1:',
    '    key = arr[i]',
    '    j = i',
    '    while j >= gap and arr[j-gap] > key:',
    '      arr[j] = arr[j-gap]',
    '      j -= gap',
    '    arr[j] = key',
    '  end for',
    'end for',
  ],
};
