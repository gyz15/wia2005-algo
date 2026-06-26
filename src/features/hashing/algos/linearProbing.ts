import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

export type HashInput = { keys: number[]; tableSize: number };

export type ProbingState = {
  tableSize: number;
  keys: number[];
  table: (number | null)[];
  inserting: number;
  probingSlot: number;
  probeCount: number;
  h0: number;
};

const defaultKeys = [15, 27, 44, 32, 89, 67, 12, 55, 73, 41];
const defaultTableSize = 10;

function* linearProbing(input: HashInput): Generator<AnimationStep<ProbingState>> {
  const theme = getCanvasTheme();
  const { keys, tableSize } = input;
  const table: (number | null)[] = Array(tableSize).fill(null);

  for (let idx = 0; idx < keys.length; idx++) {
    const k = keys[idx];
    const h0 = ((k % tableSize) + tableSize) % tableSize;
    let i = 0;
    let slot = h0;

    // Step: compute hash
    yield {
      data: {
        tableSize,
        keys,
        table: [...table],
        inserting: k,
        probingSlot: slot,
        probeCount: 0,
        h0,
      },
      highlights: [
        { elements: [slot], color: theme.barCompare, label: 'h(k)' },
      ],
      description: `h(${k}) = ${k} mod ${tableSize} = ${h0}`,
      pseudoLine: 1,
    };

    // Probe until empty slot found
    while (table[slot] !== null) {
      i++;
      slot = (h0 + i) % tableSize;

      yield {
        data: {
          tableSize,
          keys,
          table: [...table],
          inserting: k,
          probingSlot: slot,
          probeCount: i,
          h0,
        },
        highlights: [
          { elements: [h0], color: theme.barPivot, label: 'h₀' },
          { elements: [slot], color: theme.barCompare, label: 'Probing' },
        ],
        description: `Slot ${(h0 + i - 1) % tableSize} occupied — probe i=${i}: slot = (${h0} + ${i}) mod ${tableSize} = ${slot}`,
        pseudoLine: 3,
      };

      if (i >= tableSize) {
        yield {
          data: {
            tableSize,
            keys,
            table: [...table],
            inserting: k,
            probingSlot: slot,
            probeCount: i,
            h0,
          },
          highlights: [
            { elements: [h0], color: theme.barSwap, label: 'Full' },
          ],
          description: `Table full — cannot insert ${k}`,
          pseudoLine: 5,
        };
        break;
      }
    }

    if (table[slot] === null) {
      table[slot] = k;

      yield {
        data: {
          tableSize,
          keys,
          table: [...table],
          inserting: k,
          probingSlot: slot,
          probeCount: i,
          h0,
        },
        highlights: [
          { elements: [slot], color: theme.barSwap, label: 'Inserted' },
        ],
        description: `Inserted ${k} at slot ${slot} after ${i} probe${i === 1 ? '' : 's'}`,
        pseudoLine: 5,
      };
    }
  }
}

export const linearProbingModule: AlgorithmModule<HashInput, ProbingState> = {
  meta: {
    id: 'linear-probing',
    name: 'Linear Probing',
    description: 'Open addressing with linear probe sequence',
    path: '/hashing/linear-probing',
    complexity: { time: 'O(n)', space: 'O(m)' },
  },
  category: 'hashing',
  inputSchema: {
    fields: [
      { key: 'keys', label: 'Keys', type: 'array', required: true, constraints: { minLength: 1, maxLength: 20 } },
      { key: 'tableSize', label: 'Table Size (m)', type: 'number', required: true, constraints: { min: 3, max: 20 } },
    ],
  },
  generateInput: () => ({ keys: [...defaultKeys], tableSize: defaultTableSize }),
  execute: linearProbing,
  pseudoCode: [
    'for each key k:',
    '  h0 = k mod m',
    '  i = 0',
    '  while table[(h0 + i) mod m] is occupied:',
    '    i++',
    '  table[(h0 + i) mod m] = k',
    'end for',
  ],
};
