import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

export type HashInput = { keys: number[]; tableSize: number };

export type ChainState = {
  tableSize: number;
  keys: number[];
  table: (number | null)[][];
  inserting: number;
  currentSlot: number;
  inserted: number;
};

const defaultKeys = [15, 27, 44, 32, 89, 67, 12, 55, 73, 41];
const defaultTableSize = 10;

function cloneTable(table: (number | null)[][]): (number | null)[][] {
  return table.map((chain) => [...chain]);
}

function* chaining(input: HashInput): Generator<AnimationStep<ChainState>> {
  const theme = getCanvasTheme();
  const { keys, tableSize } = input;
  const table: (number | null)[][] = Array.from({ length: tableSize }, () => []);

  for (let idx = 0; idx < keys.length; idx++) {
    const k = keys[idx];
    const slot = ((k % tableSize) + tableSize) % tableSize;

    // Step 1: compute hash
    yield {
      data: {
        tableSize,
        keys,
        table: cloneTable(table),
        inserting: k,
        currentSlot: slot,
        inserted: idx,
      },
      highlights: [
        { elements: [slot], color: theme.barCompare, label: 'Hash slot' },
      ],
      description: `h(${k}) = ${k} mod ${tableSize} = ${slot}`,
      pseudoLine: 1,
    };

    // Step 2: insert into chain
    table[slot].push(k);

    yield {
      data: {
        tableSize,
        keys,
        table: cloneTable(table),
        inserting: k,
        currentSlot: slot,
        inserted: idx + 1,
      },
      highlights: [
        { elements: [slot], color: theme.barSwap, label: 'Inserted' },
      ],
      description: `Inserted ${k} into chain at slot ${slot}${table[slot].length > 1 ? ` (chain length: ${table[slot].length})` : ''}`,
      pseudoLine: 2,
    };
  }
}

export const chainingModule: AlgorithmModule<HashInput, ChainState> = {
  meta: {
    id: 'chaining',
    name: 'Chaining',
    description: 'Hash table with linked-list chains',
    path: '/hashing/chaining',
    complexity: { time: 'O(1+α)', space: 'O(m+n)' },
  },
  category: 'hashing',
  inputSchema: {
    fields: [
      { key: 'keys', label: 'Keys', type: 'array', required: true, constraints: { minLength: 1, maxLength: 20 } },
      { key: 'tableSize', label: 'Table Size (m)', type: 'number', required: true, constraints: { min: 3, max: 20 } },
    ],
  },
  generateInput: () => ({ keys: [...defaultKeys], tableSize: defaultTableSize }),
  execute: chaining,
  pseudoCode: [
    'for each key k:',
    '  slot = k mod m',
    '  append k to chain at table[slot]',
    'end for',
  ],
};
