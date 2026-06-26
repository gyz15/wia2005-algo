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
const defaultTableSize = 11; // must be prime for h₂ to generate coprime step sizes

// h₁(k) = k mod m, h₂(k) = 1 + (k mod (m-1))
// probe: (h₁ + i·h₂) mod m
function* doubleHashing(input: HashInput): Generator<AnimationStep<ProbingState>> {
  const theme = getCanvasTheme();
  const { keys, tableSize } = input;
  const table: (number | null)[] = Array(tableSize).fill(null);

  for (let idx = 0; idx < keys.length; idx++) {
    const k = keys[idx];
    const h1 = ((k % tableSize) + tableSize) % tableSize;
    const h2 = 1 + (((k % (tableSize - 1)) + (tableSize - 1)) % (tableSize - 1));
    let i = 0;
    let slot = h1;

    // Step: compute hash
    yield {
      data: {
        tableSize,
        keys,
        table: [...table],
        inserting: k,
        probingSlot: slot,
        probeCount: 0,
        h0: h1,
      },
      highlights: [
        { elements: [slot], color: theme.barCompare, label: 'h₁(k)' },
      ],
      description: `h₁(${k}) = ${k} mod ${tableSize} = ${h1}, h₂(${k}) = 1 + (${k} mod ${tableSize - 1}) = ${h2}`,
      pseudoLine: 2,
    };

    while (table[slot] !== null) {
      i++;
      slot = ((h1 + i * h2) % tableSize + tableSize) % tableSize;

      yield {
        data: {
          tableSize,
          keys,
          table: [...table],
          inserting: k,
          probingSlot: slot,
          probeCount: i,
          h0: h1,
        },
        highlights: [
          { elements: [h1], color: theme.barPivot, label: 'h₁' },
          { elements: [slot], color: theme.barCompare, label: 'Probing' },
        ],
        description: `Slot occupied — probe i=${i}: (${h1} + ${i}·${h2}) mod ${tableSize} = ${slot}`,
        pseudoLine: 4,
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
            h0: h1,
          },
          highlights: [
            { elements: [h1], color: theme.barSwap, label: 'Full' },
          ],
          description: `Cannot insert ${k} — table full`,
          pseudoLine: 6,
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
          h0: h1,
        },
        highlights: [
          { elements: [slot], color: theme.barSwap, label: 'Inserted' },
        ],
        description: `Inserted ${k} at slot ${slot} after ${i} probe${i === 1 ? '' : 's'}`,
        pseudoLine: 6,
      };
    }
  }
}

export const doubleHashingModule: AlgorithmModule<HashInput, ProbingState> = {
  meta: {
    id: 'double-hashing',
    name: 'Double Hashing',
    description: 'Open addressing with two hash functions',
    path: '/hashing/double-hashing',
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
  execute: doubleHashing,
  pseudoCode: [
    'for each key k:',
    '  h1 = k mod m',
    '  h2 = 1 + (k mod (m-1))',
    '  i = 0',
    '  while table[(h1 + i·h2) mod m] is occupied:',
    '    i++',
    '  table[(h1 + i·h2) mod m] = k',
    'end for',
  ],
};
