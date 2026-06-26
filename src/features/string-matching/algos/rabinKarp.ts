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
  hash: { textHash: number; patternHash: number };
};

const d = 256; // alphabet size
const q = 101; // prime modulus

function* rabinKarp(input: StringMatchInput): Generator<AnimationStep<StringMatchState>> {
  const theme = getCanvasTheme();
  const { text, pattern } = input;
  const n = text.length;
  const m = pattern.length;
  const found: number[] = [];

  if (m > n) return;

  // Compute h = d^(m-1) mod q
  let h = 1;
  for (let i = 0; i < m - 1; i++) {
    h = (d * h) % q;
  }

  // Compute initial hashes
  let patternHash = 0;
  let textHash = 0;
  for (let i = 0; i < m; i++) {
    patternHash = (d * patternHash + pattern.charCodeAt(i)) % q;
    textHash = (d * textHash + text.charCodeAt(i)) % q;
  }

  // Yield initial computation step
  yield {
    data: {
      text: text,
      pattern: pattern,
      shift: 0,
      matchLen: 0,
      mismatchAt: -1,
      found: [],
      hash: { textHash, patternHash },
    },
    highlights: [],
    description: `Computed pattern hash = ${patternHash} and initial window hash = ${textHash}`,
    pseudoLine: 0,
  };

  for (let s = 0; s <= n - m; s++) {
    // Hash comparison step
    yield {
      data: {
        text: text,
        pattern: pattern,
        shift: s,
        matchLen: 0,
        mismatchAt: -1,
        found: [...found],
        hash: { textHash, patternHash },
      },
      highlights: [
        {
          elements: Array.from({ length: m }, (_, i) => s + i),
          color: theme.barCompare,
          label: 'Window',
        },
      ],
      description: `Shift ${s}: text hash = ${textHash}, pattern hash = ${patternHash}${textHash === patternHash ? ' — HASH MATCH!' : ''}`,
      pseudoLine: 1,
    };

    if (textHash === patternHash) {
      // Verify character by character
      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: s,
          matchLen: 0,
          mismatchAt: -1,
          found: [...found],
          hash: { textHash, patternHash },
        },
        highlights: [
          {
            elements: Array.from({ length: m }, (_, i) => s + i),
            color: theme.barCompare,
            label: 'Verifying',
          },
        ],
        description: `Hashes match! Verifying characters at shift ${s}`,
        pseudoLine: 3,
      };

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
            hash: { textHash, patternHash },
          },
          highlights: [
            { elements: [s + j], color: theme.barCompare, label: 'Comparing' },
            ...Array.from({ length: j }, (_, k) => ({
              elements: [s + k],
              color: theme.barSorted,
              label: 'Verified',
            })),
          ],
          description: `Verifying: text[${s + j}]='${text[s + j]}' vs pattern[${j}]='${pattern[j]}'`,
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
              hash: { textHash, patternHash },
            },
            highlights: [
              { elements: [s + j], color: theme.barSwap, label: 'Mismatch' },
            ],
            description: `Spurious hit: text[${s + j}]='${text[s + j]}' ≠ pattern[${j}]='${pattern[j]}'`,
            pseudoLine: 3,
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
            hash: { textHash, patternHash },
          },
          highlights: [
            {
              elements: Array.from({ length: m }, (_, i) => s + i),
              color: theme.barSorted,
              label: 'Match found',
            },
          ],
          description: `Pattern found at shift ${s}`,
          pseudoLine: 4,
        };
      }
    }

    // Roll hash for next window
    if (s < n - m) {
      textHash = (d * (textHash - text.charCodeAt(s) * h) + text.charCodeAt(s + m)) % q;
      if (textHash < 0) textHash += q;

      yield {
        data: {
          text: text,
          pattern: pattern,
          shift: s,
          matchLen: 0,
          mismatchAt: -1,
          found: [...found],
          hash: { textHash, patternHash },
        },
        highlights: [
          { elements: [s], color: theme.barSwap, label: 'Removed' },
          { elements: [s + m], color: theme.barSorted, label: 'Added' },
        ],
        description: `Rolling hash: removed '${text[s]}', added '${text[s + m]}' → new hash = ${textHash}`,
        pseudoLine: 6,
      };
    }
  }
}

export const rabinKarpModule: AlgorithmModule<StringMatchInput, StringMatchState> = {
  meta: {
    id: 'rabin-karp',
    name: 'Rabin-Karp',
    description: 'String matching using rolling hash for efficient comparison',
    path: '/string-matching/rabin-karp',
    complexity: { time: 'O(n+m) avg, O((n-m+1)m) worst', space: 'O(1)' },
  },
  category: 'string-matching',
  inputSchema: {
    fields: [
      { key: 'text', label: 'Text', type: 'string', required: true, constraints: { minLength: 1, maxLength: 100 } },
      { key: 'pattern', label: 'Pattern', type: 'string', required: true, constraints: { minLength: 1, maxLength: 50 } },
    ],
  },
  generateInput: () => ({ text: 'abcabaabcabac', pattern: 'abaa' }),
  execute: rabinKarp,
  pseudoCode: [
    'compute pattern hash and first window hash',
    'for s = 0 to n-m:',
    '  if hash matches:',
    '    verify character by character',
    '    if match: report shift s',
    '  if s < n-m:',
    '    roll hash: remove text[s], add text[s+m]',
    'end for',
  ],
};
