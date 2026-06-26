import type { AnimationStep, AlgorithmModule } from '@/shared/types';
import { getCanvasTheme } from '@/shared/utils/theme';

type StringMatchInput = { text: string; pattern: string };

type StringMatchState = {
  text: string;
  pattern: string;
  shift: number;
  matchLen: number;
  mismatchAt: number;
  lps: number[];
  found: number[];
};

function* kmp(input: StringMatchInput): Generator<AnimationStep<StringMatchState>> {
  const theme = getCanvasTheme();
  const { text, pattern } = input;
  const n = text.length;
  const m = pattern.length;
  const found: number[] = [];
  const lps: number[] = new Array(m).fill(0);

  // --- Phase 1: Compute LPS (Longest Proper Prefix which is also Suffix) ---
  let len = 0;
  let i = 1;

  yield {
    data: {
      text: text,
      pattern: pattern,
      shift: 0,
      matchLen: 0,
      mismatchAt: -1,
      lps: [...lps],
      found: [],
    },
    highlights: [],
    description: 'Preprocessing: Computing LPS (Longest Proper Prefix-Suffix) array for pattern',
    pseudoLine: 0,
  };

  while (i < m) {
    if (pattern[i] === pattern[len]) {
      len++;
      lps[i] = len;
      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: 0,
          matchLen: 0,
          mismatchAt: -1,
          lps: [...lps],
          found: [],
        },
        highlights: [
          { elements: [i], color: theme.barSorted, label: `LPS[${i}]=${len}` },
        ],
        description: `LPS[${i}] = ${len}: pattern[${i}]='${pattern[i]}' matches pattern[${len - 1}]='${pattern[len - 1]}'`,
        pseudoLine: 0,
      };
      i++;
    } else {
      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: 0,
          matchLen: 0,
          mismatchAt: i,
          lps: [...lps],
          found: [],
        },
        highlights: [
          { elements: [i], color: theme.barSwap, label: 'LPS mismatch' },
        ],
        description: `LPS: pattern[${i}]='${pattern[i]}' ≠ pattern[${len}]='${pattern[len]}', len=${len}`,
        pseudoLine: 0,
      };

      if (len !== 0) {
        len = lps[len - 1];
      } else {
        lps[i] = 0;
        i++;
      }
    }
  }

  yield {
    data: {
      text: text,
      pattern: pattern,
      shift: 0,
      matchLen: 0,
      mismatchAt: -1,
      lps: [...lps],
      found: [],
    },
    highlights: [],
    description: `LPS array computed: [${lps.join(', ')}]`,
    pseudoLine: 0,
  };

  // --- Phase 2: Search ---
  let ti = 0; // text index
  let pi = 0; // pattern index

  while (ti < n) {
    if (text[ti] === pattern[pi]) {
      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: ti - pi,
          matchLen: pi + 1,
          mismatchAt: -1,
          lps: [...lps],
          found: [...found],
        },
        highlights: [
          { elements: [ti], color: theme.barCompare, label: 'Matching' },
        ],
        description: `Match: text[${ti}]='${text[ti]}' = pattern[${pi}]='${pattern[pi]}'`,
        pseudoLine: 3,
      };
      ti++;
      pi++;
    }

    if (pi === m) {
      found.push(ti - pi);
      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: ti - pi,
          matchLen: m,
          mismatchAt: -1,
          lps: [...lps],
          found: [...found],
        },
        highlights: [
          {
            elements: Array.from({ length: m }, (_, k) => ti - m + k),
            color: theme.barSorted,
            label: 'Match found',
          },
        ],
        description: `Pattern found at shift ${ti - m}! Using LPS to continue search`,
        pseudoLine: 5,
      };
      pi = lps[pi - 1];
    } else if (ti < n && text[ti] !== pattern[pi]) {
      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: ti - pi,
          matchLen: pi,
          mismatchAt: ti,
          lps: [...lps],
          found: [...found],
        },
        highlights: [
          { elements: [ti], color: theme.barSwap, label: 'Mismatch' },
        ],
        description: `Mismatch: text[${ti}]='${text[ti]}' ≠ pattern[${pi}]='${pattern[pi]}', pi=${pi}`,
        pseudoLine: 6,
      };

      if (pi !== 0) {
        const newPi = lps[pi - 1];
        yield {
          data: {
            text: text,
            pattern: pattern,
            shift: ti - newPi,
            matchLen: newPi,
            mismatchAt: -1,
            lps: [...lps],
            found: [...found],
          },
          highlights: [],
          description: `Using LPS: skipping j from ${pi} to LPS[${pi - 1}]=${newPi}`,
          pseudoLine: 7,
        };
        pi = newPi;
      } else {
        yield {
          data: {
            text: text,
            pattern: pattern,
            shift: ti - pi,
            matchLen: 0,
            mismatchAt: -1,
            lps: [...lps],
            found: [...found],
          },
          highlights: [],
          description: `j=0, advancing text index to ${ti + 1}`,
          pseudoLine: 8,
        };
        ti++;
      }
    }
  }
}

export const kmpModule: AlgorithmModule<StringMatchInput, StringMatchState> = {
  meta: {
    id: 'kmp',
    name: 'Knuth-Morris-Pratt',
    description: 'Efficient string matching using failure function to skip redundant comparisons',
    path: '/string-matching/kmp',
    complexity: { time: 'O(n+m)', space: 'O(m)' },
  },
  category: 'string-matching',
  inputSchema: {
    fields: [
      { key: 'text', label: 'Text', type: 'string', required: true, constraints: { minLength: 1, maxLength: 100 } },
      { key: 'pattern', label: 'Pattern', type: 'string', required: true, constraints: { minLength: 1, maxLength: 50 } },
    ],
  },
  generateInput: () => ({ text: 'abcabaabcabac', pattern: 'abaa' }),
  execute: kmp,
  pseudoCode: [
    'compute LPS array for pattern',
    'i = 0, j = 0  // text and pattern indices',
    'while i < n:',
    '  if text[i] == pattern[j]:',
    '    i++, j++',
    '  if j == m: found match at i-m; j = lps[j-1]',
    '  else if i < n and mismatch:',
    '    if j != 0: j = lps[j-1]',
    '    else: i++',
    'end while',
  ],
};
