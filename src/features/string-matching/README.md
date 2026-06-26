# String Matching Feature

Pattern matching algorithms for finding occurrences of a pattern string within a text string.

## Algorithms

### 1. Naive String Matching (Brute Force)

**File:** `algos/naiveSearch.ts`

Checks every possible starting position in the text to see if the pattern matches.

**Complexity:**
- Time: O((n-m+1)·m) where n = text length, m = pattern length
- Space: O(1)

**How it works:**
- For each shift position s from 0 to n-m
- Compare pattern[0..m-1] with text[s..s+m-1] character by character
- Report match if all characters match
- Break early on first mismatch

**Best for:** Simple cases, short patterns, educational purposes

---

### 2. Rabin-Karp

**File:** `algos/rabinKarp.ts`

Uses rolling hash to quickly filter candidate positions, then verifies matches.

**Complexity:**
- Time: O(n+m) average case, O((n-m+1)·m) worst case (many hash collisions)
- Space: O(1)

**How it works:**
- Compute hash of pattern: h(pattern)
- Compute hash of first window: h(text[0..m-1])
- For each shift s:
  - If hashes match, verify character by character
  - Roll hash for next window: remove leading char, add trailing char
  - Formula: `h = (d × (h - text[s] × d^(m-1)) + text[s+m]) mod q`
  - Uses d=256 (alphabet size), q=101 (prime modulus)

**Best for:** Multiple pattern matching (extend by hashing multiple patterns), plagiarism detection

**Key insight:** Hash comparison is O(1), so we skip most positions without character comparisons

---

### 3. Knuth-Morris-Pratt (KMP)

**File:** `algos/kmp.ts`

Preprocesses pattern to build LPS (Longest Proper Prefix which is also Suffix) array, enabling intelligent skipping on mismatches.

**Complexity:**
- Time: O(n+m) - always linear
- Space: O(m) for LPS array

**How it works:**

**Phase 1: Build LPS array**
- LPS[i] = length of longest proper prefix of pattern[0..i] that is also a suffix
- Example: pattern "abab" → LPS = [0, 0, 1, 2]
  - LPS[0] = 0 (no proper prefix)
  - LPS[1] = 0 ("ab" has no proper prefix = suffix)
  - LPS[2] = 1 ("aba" has "a" as both prefix and suffix)
  - LPS[3] = 2 ("abab" has "ab" as both prefix and suffix)

**Phase 2: Search**
- Maintain two pointers: i (text), j (pattern)
- If text[i] == pattern[j]: advance both
- If mismatch after j matches:
  - Don't move i back
  - Set j = LPS[j-1] (skip redundant comparisons)
- If j reaches m: found match at i-m, set j = LPS[j-1]

**Best for:** Single pattern matching, worst-case guarantees, DNA sequence matching

**Key insight:** Never backs up in text, making it ideal for streaming data

---

## Visualization

**Component:** `components/StringVisualizer.tsx`

The canvas displays:
- **Text row:** Characters with index labels above
- **Pattern row:** Aligned under current shift position
- **Highlighting:**
  - Yellow (`barCompare`): Currently comparing characters
  - Red (`barSwap`): Mismatch detected
  - Green (`barSorted`): Matched characters
  - Purple (`barPivot`): LPS array (KMP only)
- **Found matches:** Count and positions shown at bottom
- **Hash values:** Displayed for Rabin-Karp

**Legend:** Shows active highlight colors and their meanings

---

## Input Schema

All three algorithms use the same input format:

```typescript
{
  text: string;      // The text to search in (1-100 chars)
  pattern: string;   // The pattern to find (1-50 chars)
}
```

**Default input:** `{ text: 'abcabaabcabac', pattern: 'abaa' }`

---

## State Structure

Each algorithm yields `AnimationStep<StringMatchState>` with:

```typescript
{
  text: string;           // Full text
  pattern: string;        // Full pattern
  shift: number;          // Current shift position
  matchLen: number;       // Characters matched so far
  mismatchAt: number;     // Index of mismatch (-1 if none)
  found: number[];        // All match positions found so far
  lps?: number[];         // LPS array (KMP only)
  hash?: {                // Hash values (Rabin-Karp only)
    textHash: number;
    patternHash: number;
  };
}
```

---

## Pseudocode

### Naive Search
```
for s = 0 to n-m:
  match = true
  for j = 0 to m-1:
    if text[s+j] != pattern[j]:
      match = false; break
  if match: report shift s
end for
```

### Rabin-Karp
```
compute pattern hash and first window hash
for s = 0 to n-m:
  if hash matches:
    verify character by character
    if match: report shift s
  if s < n-m:
    roll hash: remove text[s], add text[s+m]
end for
```

### KMP
```
compute LPS array for pattern
i = 0, j = 0  // text and pattern indices
while i < n:
  if text[i] == pattern[j]:
    i++, j++
  if j == m: found match at i-m; j = lps[j-1]
  else if i < n and mismatch:
    if j != 0: j = lps[j-1]
    else: i++
end while
```

---

## Route

**Path:** `/string-matching/:algoId`

**Algo IDs:** `naive-search`, `rabin-karp`, `kmp`

**Example:** `/#/string-matching/kmp`

---

## Integration

1. **Algorithms registered in:** `src/shared/utils/topics.ts`
2. **Route added in:** `src/App.tsx`
3. **Page component:** `StringMatchingPage.tsx` uses generic `AlgorithmPage`
4. **Visualizer:** Custom `StringVisualizer` for string-specific rendering

---

## Comparison

| Algorithm | Best Case | Worst Case | Space | Preprocessing | Use Case |
|-----------|-----------|------------|-------|---------------|----------|
| Naive | O(n) | O((n-m+1)m) | O(1) | None | Simple, short patterns |
| Rabin-Karp | O(n+m) | O((n-m+1)m) | O(1) | O(m) | Multiple patterns |
| KMP | O(n+m) | O(n+m) | O(m) | O(m) | Guaranteed linear, streaming |

---

## Testing

The algorithms are pure functions that can be tested independently:

```typescript
import { naiveSearchModule } from './algos/naiveSearch';

const input = { text: 'ababc', pattern: 'ab' };
const gen = naiveSearchModule.execute(input);
const steps = Array.from(gen);

expect(steps.length).toBeGreaterThan(0);
expect(steps.some(s => s.data.found.includes(0))).toBe(true);
expect(steps.some(s => s.data.found.includes(2))).toBe(true);
```

---

## Future Enhancements

- **Boyer-Moore:** More efficient for single pattern (bad character + good suffix rules)
- **Aho-Corasick:** Multi-pattern matching with finite automaton
- **Regular expressions:** NFA/DFA-based matching
- **Fuzzy matching:** Levenshtein distance, approximate matching
- **Visualization improvements:**
  - Show sliding window animation
  - Highlight matched substrings in text
  - Display hash computation steps (Rabin-Karp)
  - Show LPS array construction animation (KMP)
