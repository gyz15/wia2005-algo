import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type StringMatchInput = { text: string; pattern: string };

type StringMatchState = {
  text: string;
  pattern: string;
  shift: number;
  matchLen: number;
  mismatchAt: number;
  found: number[];
};

function* naiveSearch(input: StringMatchInput): Generator<AnimationStep<StringMatchState>> {
  const theme = getCanvasTheme();
  const { text, pattern } = input;
  const n = text.length;
  const m = pattern.length;
  const found: number[] = [];

  for (let s = 0; s <= n - m; s++) {
    let match = true;

    for (let j = 0; j < m; j++) {
      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: s,
          matchLen: j,
          mismatchAt: -1,
          found: [...found],
        },
        highlights: [
          { elements: [s + j], color: theme.barCompare, label: 'Comparing' },
        ],
        description: `Comparing text[${s + j}]='${text[s + j]}' with pattern[${j}]='${pattern[j]}'`,
        pseudoLine: 3,
      };

      if (text[s + j] !== pattern[j]) {
        match = false;
        yield {
          data: {
            text: text,
            pattern: pattern,
            shift: s,
            matchLen: j,
            mismatchAt: s + j,
            found: [...found],
          },
          highlights: [
            { elements: [s + j], color: theme.barSwap, label: 'Mismatch' },
          ],
          description: `Mismatch: text[${s + j}]='${text[s + j]}' ≠ pattern[${j}]='${pattern[j]}'`,
          pseudoLine: 4,
        };
        break;
      }
    }

    if (match) {
      found.push(s);
      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: s,
          matchLen: m,
          mismatchAt: -1,
          found: [...found],
        },
        highlights: [
          {
            elements: Array.from({ length: m }, (_, i) => s + i),
            color: theme.barSorted,
            label: 'Match found',
          },
        ],
        description: `Pattern found at shift ${s}`,
        pseudoLine: 5,
      };
    }
  }
}

export const naiveSearchModule: AlgorithmModule<StringMatchInput, StringMatchState> = {
  meta: {
    id: 'naive-search',
    name: 'Naive String Matching',
    description: 'Brute-force string matching checking all positions',
    path: '/string-matching/naive-search',
    complexity: { time: 'O((n-m+1)m)', space: 'O(1)' },
  },
  category: 'string-matching',
  inputSchema: {
    fields: [
      { key: 'text', label: 'Text', type: 'string', required: true, constraints: { minLength: 1, maxLength: 100 } },
      { key: 'pattern', label: 'Pattern', type: 'string', required: true, constraints: { minLength: 1, maxLength: 50 } },
    ],
  },
  generateInput: () => ({ text: 'abcabaabcabac', pattern: 'abaa' }),
  execute: naiveSearch,
  pseudoCode: [
    'for s = 0 to n-m:',
    '  match = true',
    '  for j = 0 to m-1:',
    '    if text[s+j] != pattern[j]:',
    '      match = false; break',
    '  if match: report shift s',
    'end for',
  ],
};
