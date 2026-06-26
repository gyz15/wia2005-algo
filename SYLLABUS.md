# Algorithm Design and Analysis — Syllabus

## Lecture 1: Introduction to Algorithm Design & Analysis (Pt 1)

**Topics:**
- What is an algorithm and its properties (correctness, concrete steps, no ambiguity, finiteness, termination)
- A computer program is an instance/concrete representation of an algorithm
- Why study algorithms: scalability, feasibility, performance as currency of computing; applications in web search, biology, graphics, security, multimedia, social networks, physics, compilers, e-commerce, etc.
- Asymptotic analysis and growth of functions
- Asymptotic notation: Big-O (upper bound), Big-Omega (lower bound), Big-Theta (tight bound)
- Best, average, and worst-case running time (worst time is of primary interest)
- Pseudocode representation (human-readable, implementation-independent)
- Types of algorithm: iterative vs. recursive
- Analysis of iterative algorithms (counting statement executions: operations, comparisons, pointer references, function calls, loops)

**Key Concepts:**
- Rate of growth: constant, logarithmic, linear, quadratic, cubic, exponential
- `1 < log n < sqrt(n) < n < n log n < n^2 < n^3 < 2^n < 3^n < n^n`
- Dropping lower-order terms and constant coefficients (demonstrated with table: 60n^2+5n+1 vs 60n^2 at n=10,100,1000,10000)
- Changing units does not affect asymptotic growth rate
- Formal justification of O, Omega, Theta using `f(n) ≤ cg(n)` / `f(n) ≥ cg(n)` / `c₁g(n) ≤ f(n) ≤ c₂g(n)` with n₀ and c
- Formal examples: `f(n) = 3n + 2` proved as `O(n²)`, `Ω(n)`, `Θ(n)`

**Examples:**
- Insertion Sort — Best: Ω(n), Worst: O(n²) (or Θ(n²) worst-case)
- Iterative analysis examples:
  - Single loop: O(n)
  - Nested loops: O(n²)
  - Three nested loops with log factor: O(n² log n)
- Self-practice: 10 additional examples (nested, logarithmic, dependent loops)

---

## Lecture 2: Introduction to Algorithm Design & Analysis (Pt 2)

**Topics:**
- Recursive algorithms and recurrence relations
- Recurrence: an equation describing a function in terms of its value on smaller inputs
- Connection to divide-and-conquer paradigm
- Properties: Base Case (terminates recursion) and Set of Conditions (reduces toward base case)
- Example: factorial — `T(n) = 1 + T(n-1)` (constant work + recursive call on n-1)
- Three methods for solving recurrences:

### 1. Back Substitution Method (Substitution Method)
- Guess the form of the solution, use mathematical induction to verify
- Full step-by-step examples:
  - `T(n) = 1 + T(n-1), T(0) = 1` → solve for k where n-k=0 → `T(n) = n` → **O(n)**
  - `T(n) = n + T(n-1), T(1) = 1` → arithmetic series `n + (n-1) + ... + 2 + 1 = n(n+1)/2` → **O(n²)**

### 2. Recursion Tree Method
- Each node = cost of a single subproblem; sum per-level costs
- Full examples:
  - `T(n) = 2T(n/2) + C` → geometric series `2^0 + 2^1 + ... + 2^{log n}` → depth `log n` → **O(n)**
  - `T(n) = 2T(n/2) + n` → `log n` layers each costing `n` → **O(n log n)**

### 3. Master Method
- General form: `T(n) = aT(n/b) + Θ(n^k log^p n)` where `a ≥ 1`, `b > 1`, `k ≥ 0`, `p` = real number
- Cases based on comparing `log_b(a)` vs `k`:

| Case | Condition | Result |
|------|-----------|--------|
| 1 | `log_b(a) > k` | `T(n) = Θ(n^{log_b(a)})` |
| 2a | `log_b(a) = k`, `p > -1` | `T(n) = Θ(n^k log^{p+1} n)` |
| 2b | `log_b(a) = k`, `p = -1` | `T(n) = Θ(n^k log log n)` |
| 2c | `log_b(a) = k`, `p < -1` | `T(n) = Θ(n^k)` |
| 3a | `log_b(a) < k`, `p ≥ 0` | `T(n) = Θ(n^k log^p n)` |
| 3b | `log_b(a) < k`, `p < 0` | `T(n) = O(n^k)` |

**Master Method Examples:**
- Case 1: `16T(n/4) + n` → Θ(n²); `3T(n/2) + n` → Θ(n^{log₂3})
- Case 2: `4T(n/2) + n²` → Θ(n² log n); `2T(n/2) + n log n` → Θ(n log² n); `2T(n/2) + n/log n` → Θ(n log log n); `2T(n/2) + n/log² n` → Θ(n)
- Case 3: `6T(n/3) + n² log n` → Θ(n² log n); `7T(n/49) + n² log n` → Θ(n² log n)
- Inadmissible: `T(n) = 0.5T(n/2) + 1/n` (a ≤ 1 — Master Theorem does not apply)

---

## Lecture 3: Sorting Algorithms

**Topics:**
- What is sorting: arranging data in a particular format (numerical or lexicographical order)
- Why sorting: fundamental CS problem, optimized searching, readable presentation
- Classification of sorting algorithms:
  - In-place (e.g., Insertion Sort) vs Not-in-place (e.g., Merge Sort)
  - Stable (preserves input sequence) vs Not Stable
  - Adaptive (can exploit pre-sorted input, e.g., Insertion Sort) vs Non-adaptive
  - Online (processes data as fed, e.g., Insertion Sort) vs Offline (needs all input, e.g., Selection Sort)
  - Increasing vs Non-decreasing order, Decreasing vs Non-increasing order
- How to choose: input size, nearly sorted/random/reversed/duplicate data, best worst-case, good average-case, universe/range

**Algorithms:**

### Bubble Sort
- Repeatedly swap adjacent out-of-order elements
- Time Complexity: **Θ(n²)** (both best and worst for standard implementation)
- In-place: Yes, Stable: Yes, Adaptive: No, Online: No

### Counting Sort
- Sorts by numeric keys over a specific range; no comparisons
- Used as subroutine for Radix Sort
- Steps: (1) Initialize count array, (2) Count occurrences, (3) Compute running sum, (4) Rearrange output
- Time Complexity: **Θ(n + k)** where k is the key range
- In-place: No, Stable: Yes

### Radix Sort
- Non-comparative integer sort; groups by individual digits (LSD to MSD)
- Uses Counting Sort (or any stable sort) as subroutine
- LSD example: sort by ones digit → tens digit → hundreds digit
- Time Complexity: **Θ(d(n + k))** where d = number of digits, k = radix
- In-place: No, Stable: Yes

### Bucket Sort
- Distribute elements into buckets, sort each bucket (Insertion Sort by default), merge
- Assumption: uniform distribution of input (e.g., in [0,1))
- Time Complexity: **Θ(n)** average case
- In-place: No, Stable: Yes

### Shell Sort
- Generalization of Insertion Sort; compares elements at a distance (gap)
- Gap reduces each pass; last pass gap = 1 (like Insertion Sort)
- Example gap sequence: `floor(n/2)`, `floor(n/4)`, ...
- Time Complexity: **Varies by gap sequence** — slightly worse than Θ(n log n) to Θ(n²)
- In-place: Yes, Stable: No

**Algorithms & Complexity:**

| Algorithm | Time Complexity | In-place | Stable | Adaptive | Online |
|-----------|----------------|----------|--------|----------|--------|
| Bubble Sort | Θ(n²) | Yes | Yes | No | No |
| Counting Sort | Θ(n + k) | No | Yes | N/A | No |
| Radix Sort | Θ(d(n + k)) | No | Yes | N/A | No |
| Bucket Sort | Θ(n) avg | No | Yes | No | No |
| Shell Sort | Θ(n log n) to Θ(n²) | Yes | No | No | No |

**Dataset Recommendations (from lecture):**
- Nearly Sorted (e.g., [1,2,3,4,6,5,7,8,9,10]): Insertion Sort, Stable Sorts
- Reverse Sorted (e.g., [100,90,...,10]): Merge Sort, Heap Sort
- Many Duplicates (e.g., [5,1,5,3,5,2,1,3,5,2]): Counting Sort, Stable Sorts
- Random Large Range (e.g., [42,7,89,3,105,64,...]): Quick Sort, Merge Sort

---

## Lecture 4: String Matching

**Topics:**
- String-matching problem formalization: text `T[1..n]` (length n), pattern `P[1..m]` (length m ≤ n), alphabet Σ (e.g., Σ = {0,1} or Σ = {a,b,...,z})
- Applications: text editors (find word), DNA sequence search, internet search engines
- Naive (Brute-force) string matching
- Finite automaton string matching
- Rabin-Karp algorithm (rolling hash)
- Knuth-Morris-Pratt (KMP) algorithm (LPS/prefix array)
- Pre-processing text approach (Trie-based, for static text with many queries)
- Tries: standard, compressed, suffix

### Naive (Brute-Force) String Matching
- Check condition `P[1..m] = T[s+1..s+m]` for each of the `n - m + 1` possible shifts s
- No preprocessing phase
- Example: find P = "abaa" in T = "abcabaabcabac" → pattern occurs at shift s = 3
- Constant extra space; always shifts by exactly 1 position; comparisons in any order
- Searching phase: O((n-m+1)m) = O(nm); 2n expected text character comparisons

### Finite Automaton String Matching
- Finite automaton M = 5-tuple `(Q, q₀, A, Σ, δ)`:
  - Q: finite set of states
  - q₀: start state
  - A: set of accepting states
  - Σ: finite input alphabet
  - δ: transition function `Q × Σ → Q`
- Example: on input "abaaa", automaton enters states `<0, 1, 0, 1, 0, 1>` → accepts; on "abbaa" → `<0, 1, 0, 0, 1, 0>` → rejects
- String-matching automaton for pattern P[1..m]:
  - Preprocessing step constructs automaton using suffix function σ
  - σ(x) = length of longest prefix of P that is a suffix of string x
  - Each text character examined exactly once → O(n) searching
- Especially useful for regular expressions in compilers (parsers)

### Rabin-Karp Algorithm
- Uses rolling hash to compare pattern hash with text substring hash
- Preprocessing: compute hash of pattern P → O(m)
- Searching: slide window across text, update hash in O(1) per shift
- Worst-case: O((n-m+1)m) — hash collisions require character-by-character verification
- Generalizes to other problems (e.g., two-dimensional pattern matching)

### Knuth-Morris-Pratt (KMP) Algorithm
- Avoids re-checking characters by using precomputed prefix function π (LPS array)
- When mismatch occurs at position q, shift pattern based on π[q] instead of shifting by 1
- Prefix function π for pattern P: `π[q]` = length of longest proper prefix of `P[1..q]` that is also a suffix of `P[1..q]`
- Example — prefix function for P = "ababaca":

| q | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| P[q] | a | b | a | b | a | c | a |
| π[q] | 0 | 0 | 1 | 2 | 3 | 0 | 1 |

- Preprocessing: O(m) to compute π; Searching: O(n); Overall: O(n + m)
- KMP-MATCHER follows from FINITE-AUTOMATON-MATCHER but uses π instead of full transition function δ

### Tries (Pre-processing Text Approach)
- Used when text does not change and many search queries are performed (e.g., dictionary)
- A trie is a multi-way tree for representing a collection of strings
- Each edge labelled with a character; each leaf corresponds to a stored string (path from root)
- **Standard Trie:** ordered tree, children alphabetically ordered, paths from external nodes to root yield strings
  - Space: O(n) where n = total size of strings
  - Search/Insert/Delete: O(dm) where m = query string length, d = alphabet size
- **Compressed Trie:** nodes of degree ≥ 2 (chains of redundant nodes compressed)
- **Suffix Trie:** compressed trie for all suffixes of a text
  - Space: O(n); search: O(dm); construction: O(n)
- Word matching: insert words of text into trie; each leaf stores occurrences of associated word

**Algorithms & Complexity:**

| Algorithm | Preprocessing | Searching | Notes |
|-----------|--------------|-----------|-------|
| Naive | None | O((n-m+1)m) | Constant extra space; 2n expected character comparisons; always shifts by 1 |
| Finite Automaton | O(m\|Σ\|) | O(n) | Each text character examined exactly once; also used in compilers (regex) |
| Rabin-Karp | O(m) | O((n-m+1)m) worst | Rolling hash; generalizes to 2D pattern matching |
| KMP | O(m) | O(n) | Overall O(n + m); uses prefix function π / LPS array; derived from finite-automaton matcher |

**Data Structures:**
- Standard Trie: O(n) space, O(dm) search/insert/delete
- Compressed Trie: nodes of degree at least 2 (chains compressed)
- Suffix Trie: O(n) space, O(dm) search, O(n) construction

---

## Lecture 5: Divide and Conquer Algorithm

**Topics:**
- Algorithm design paradigms overview: D&C, DP, Greedy, Brute force, Backtracking
- Merge Sort
- Quick Sort (partitioning, worst/best/unbalanced-split analysis)
- Randomized Quicksort
- Binary Search
- Powering a number
- Fibonacci numbers (bottom-up, recursive squaring)
- Matrix multiplication (D&C with four n/2 × n/2 partitions)

**Algorithms & Complexity:**

| Algorithm | Time Complexity | Recurrence | Notes |
|-----------|----------------|------------|-------|
| Merge Sort | O(n log n) | T(n) = 2T(n/2) + O(n) | Trivial divide, linear-time merge |
| Quick Sort (best) | O(n log n) | T(n) = 2T(n/2) + O(n) | Even split |
| Quick Sort (avg) | O(n log n) | — | Proportional or mixed splits still yield O(n log n) |
| Quick Sort (worst) | O(n²) | T(n) = T(0) + T(n-1) + O(n) | Sorted or reverse-sorted input; partition around min/max |
| Randomized Quicksort | O(n log n) expected | — | Random pivot makes running time independent of input order |
| Binary Search | O(log n) | T(n) = T(n/2) + O(1) | Trivial combine |
| Powering a number | O(log n) | T(n) = T(n/2) + O(1) | Naive is O(n); uses a^n = a^(n/2) · a^(n/2) |
| Fibonacci (bottom-up) | O(n) | — | Sum the two previous numbers sequentially |
| Fibonacci (recursive squaring) | O(log n) | — | Unreliable due to floating-point round-off errors |

**Quick Sort additional analysis:**
- 1:9 proportional split: `T(n) = T(n/10) + T(9n/10) + O(n) = O(n log n)`
- Alternate good/not-good: `G(n) = 2N(n/2) + O(n)`, `N(n) = G(n-1) + O(n)` → `G(n) = O(n log n)`
- Assumes distinct elements (otherwise use 3-way quicksort)

---

## Lecture 6: Heapsort

**Topics:**
- Heapsort combines better attributes of insertion sort (in-place) and merge sort (O(n log n))
- Binary heap data structure: array viewed as nearly complete binary tree
- Array representation: `A.length` (number of elements) and `A.heap-size` (elements stored in heap)
- Tree filled on all levels except possibly lowest (filled left to right)
- Max-heap property: `A[PARENT(i)] ≥ A[i]` — root is maximum
- Min-heap property: `A[PARENT(i)] ≤ A[i]` — root is minimum
- Computing indices (1-indexed):
  - `PARENT(i) = floor(i/2)` — right-shift by 1 bit
  - `LEFT(i) = 2i` — left-shift by 1 bit
  - `RIGHT(i) = 2i + 1` — left-shift by 1 bit, add 1

### MAX-HEAPIFY — Maintaining the Heap Property
- Input: array A and index i; assumes subtrees rooted at LEFT(i) and RIGHT(i) are max-heaps but A[i] may violate
- Compare A[i] with LEFT(i) and RIGHT(i); swap with largest child if needed; recurse on affected subtree
- Example: MAX-HEAPIFY(A, 2) with A.heap-size = 10:
  - A[2] violates max-heap (not larger than both children)
  - Swap A[2] with A[4] → fixes node 2 but destroys property at node 4
  - Swap A[4] with A[9] → fixes node 4, recurse on 9 → no change
- Recurrence: `T(n) ≤ T(2n/3) + Θ(1)` → **T(n) = Θ(log n)** (Master Theorem)
- Alternative: O(h) where h is height of node i

### BUILD-MAX-HEAP — Building a Heap
- Convert array A[1..n] into max-heap using bottom-up MAX-HEAPIFY calls
- Start from `floor(n/2)` down to 1 (all leaves already satisfy heap property)
- Loop invariant: before each call to MAX-HEAPIFY(A, i), both subtrees of i are max-heaps
- Naive bound: O(n) calls × O(log n) each = O(n log n)
- **Tighter bound: O(n)** — based on summing over node heights: `Σ(h=0 to log n) ⌈n/2^(h+1)⌉ · O(h) = O(n)`

### HEAPSORT Algorithm
- Steps: (1) BUILD-MAX-HEAP on A[1..n], (2) Swap A[1] (max) with A[n], (3) Decrement A.heap-size, (4) MAX-HEAPIFY(A, 1), (5) Repeat 2-4 for i = n-1 down to 2
- BUILD-MAX-HEAP: O(n); n-1 calls to MAX-HEAPIFY each O(log n) → **O(n log n)**
- Despite optimal complexity, good quicksort implementation usually beats heapsort in practice

### Priority Queues
- Heap used as efficient priority queue (max-priority or min-priority)
- Each element has associated key value
- **Max-priority queue operations:**

| Operation | Time | Description |
|-----------|------|-------------|
| HEAP-MAXIMUM | O(1) | Returns root A[1] without modifying heap |
| HEAP-EXTRACT-MAX | O(log n) | Removes and returns root; swaps last leaf to root; MAX-HEAPIFY |
| HEAP-INCREASE-KEY | O(log n) | Increases key at index i; bubbles up to restore heap property |
| MAX-HEAP-INSERT | O(log n) | Inserts new element with key = -∞; calls HEAP-INCREASE-KEY |

- Min-priority queue: symmetric operations (INSERT, MINIMUM, EXTRACT-MIN, DECREASE-KEY)

**Key Concepts:**
- Heap combines in-place (like insertion sort) with O(n log n) worst-case (like merge sort)
- BUILD-MAX-HEAP is O(n) not O(n log n) — tighter analysis using node heights
- MAX-HEAPIFY worst case: 2n/3 split → T(n) ≤ T(2n/3) + Θ(1)
- Heap height = ⌊log n⌋; all heap operations bounded by O(h) = O(log n)

---

## Lecture 7: Probabilistic Analysis and Randomised Algorithms

**Topics:**
- Deterministic worst-case vs expected performance
- Worst case can be rare but catastrophic; average case can be misleading if computed badly
- Randomised algorithms: guarantee expected performance, input order becomes irrelevant
- Probabilistic analysis fundamentals: random variables, expectation, linearity of expectation, indicator random variables

### Deterministic vs Randomised

| Property | Deterministic | Randomised |
|----------|--------------|------------|
| Worst-case | Fixed | Probabilistic |
| Input control | Input controls outcome | Algorithm controls randomness |
| Predictability | Predictable | Hard to exploit |

### Probabilistic Analysis
- Running time depends on input distribution
- Need assumption on input distribution to compute average running time
- Two conditions required: (1) assumptions can be made on inputs, (2) inputs chosen from known probability distribution
- Algorithm itself remains deterministic; randomness comes from input assumptions

### The Hiring Problem
- n candidates interviewed one per day
- Interview cost: Cᵢ per candidate (unavoidable, incurred for all n)
- Hiring cost: Cₕ per hire (only when candidate is better than current assistant)
- Total cost: O(nCᵢ + mCₕ) where m = number hired
- Focus on analysing hiring cost mCₕ (varies with input)
- Best case: hire only the best candidate (m=1)
- Worst case: hire every candidate (m=n) → candidates arrive in increasing quality order → cost O(nCₕ)

### Indicator Random Variables (IRV)
- Converts between probabilities and expectations
- Given sample space S and event A: `X_A = I{A}` = 1 if A occurs, 0 otherwise
- **Lemma 1:** `E[X_A] = Pr{A}` (proof: E[I{A}] = 1·Pr{A} + 0·Pr{¬A} = Pr{A})
- Coin flip example (single): X_H = I{H}; E[X_H] = Pr{H} = 1/2
- Coin flip (n times): X = Σᵢ Xᵢ where Xᵢ = I{i-th flip is H}; E[X] = Σ E[Xᵢ] = n/2 (linearity of expectation)

### Hiring Problem Analysis with IRV
- Xᵢ = I{candidate i is hired}; E[Xᵢ] = 1/i (candidate i has 1/i probability of being best among first i)
- Total hires X = Σᵢ₌₁ⁿ Xᵢ
- E[X] = Σᵢ₌₁ⁿ 1/i = Hₙ (harmonic number) = ln n + O(1) ≈ ln n
- Expected hiring cost: **O(Cₕ ln n)**

### Randomised Hiring Algorithm
- Avoid worst case by randomly permuting candidate list before interviewing
- No assumption about input distribution needed; algorithm uses random numbers
- Each of n! permutations equally likely
- Different runs on same input may produce different results

### Order Statistics
- i-th order statistic = i-th smallest element in a set of n elements
- Minimum = 1st order statistic (i=1); Maximum = n-th order statistic (i=n)
- Median: "halfway point" — unique for odd n; lower median (i=⌊n/2⌋) and upper median (i=⌈n/2⌉) for even n
- Naive: sort then index → O(n log n)

### RANDOMIZED-SELECT
- Modelled after quicksort; partition input array recursively
- Unlike quicksort, recurse on only **one side** of partition (the side containing the desired rank)
- RANDOMIZED-PARTITION equally likely to return any element as pivot
- Analysis using indicator random variables Xₖ (subarray has k elements with probability 1/n)
- **Expected time: O(n)** — proved by substitution: assume E[T(n)] ≤ cn, show recurrence resolves

### SELECT (Deterministic, Median-of-Medians)
- Guaranteed O(n) worst-case selection
- Algorithm (5 steps):
  1. Divide n elements into ⌊n/5⌋ groups of 5 (plus one remainder group)
  2. Find median of each group (insertion sort groups of ≤5, pick median)
  3. Recursively SELECT the median x of the ⌈n/5⌉ medians (if even count, pick lower median)
  4. Partition input around median-of-medians x; let k = rank of x
  5. If i=k return x; if i<k recurse on low side for i-th; if i>k recurse on high side for (i-k)-th
- **Worst-case bound derivation:**
  - At least half of ⌈n/5⌉ medians ≥ x → at least half contribute ≥3 elements > x
  - Discounting remainder group and group containing x: elements > x ≥ `3(⌈n/10⌉ - 2) ≥ 3n/10 - 6`
  - Recursive call on at most `n - (3n/10 - 6) = 7n/10 + 6` elements
  - Recurrence: `T(n) ≤ T(⌈n/5⌉) + T(7n/10 + 6) + O(n)`
  - Show T(n) ≤ cn by substitution: `c(n/5 + 1) + c(7n/10 + 6) + O(n) = c(9n/10 + 7) + O(n) ≤ cn` for large enough c

**Algorithms & Complexity:**

| Algorithm | Time Complexity |
|-----------|----------------|
| Naive selection (sort + index) | O(n log n) |
| RANDOMIZED-SELECT | O(n) expected |
| SELECT (deterministic, median-of-medians) | O(n) worst-case |

**Key Concepts:**
- Harmonic series: `E[X] = Hₙ = ln n + O(1)` from hiring analysis
- Linearity of expectation: `E[Σ Xᵢ] = Σ E[Xᵢ]` (even when Xᵢ are not independent)
- Indicator random variable: `E[I{A}] = Pr{A}`
- 7n/10 + 6 worst-case bound for SELECT guarantees good split
- SELECT vs RANDOMIZED-SELECT: deterministic O(n) worst-case vs expected O(n)

---

## Lecture 8: Hashing

**Topics:**
- Applications: dictionary, spell-checkers, symbol tables in compilers, file-system indexing, routing in networks — all require fast retrieval/access/search/insert/delete
- Direct-address tables and limitations
- Hash tables, hash functions, collision handling
- Chaining (linked lists) and Open Addressing (probing)

### Direct-Address Tables
- Array T[0..m-1] where each slot corresponds to key in universe U = {0, 1, ..., m-1}
- Each position (slot) contains pointer to element with that key (or NIL)
- All operations (search, insert, delete) in O(1)
- **Limitation:** impractical when |U| is large — wastes space if stored keys K << |U|

### Hash Tables
- Element with key k stored in slot h(k) instead of slot k
- Hash function h: U → {0, 1, ..., m-1} where m << |U|
- **Collision:** two keys k₁, k₂ map to same slot (h(k₁) = h(k₂))

### Collision Handling — Chaining
- All elements hashing to same slot placed in linked list at that slot
- T[j] contains linked list of all keys with hash value j
- Doubly linked preferred (faster deletion)
- Insert: O(1); Search: proportional to chain length; Delete: O(1) with doubly linked
- **Advantages:** easy to implement, table never full, less dependent on hash function
- **Disadvantages:** space wastage, long chains → O(n) worst-case search, extra memory for pointers
- **Load factor:** α = n/m (average chain length; can be < 1, = 1, or > 1)
- Average search/insert/delete: **O(1 + α)** under simple uniform hashing assumption
- Worst case: all n keys hash to same slot → O(n)

### Hash Functions
- Good hash function ≈ simple uniform hashing: each key equally likely to hash to any slot, independent of other keys
- **Division method:** `h(k) = k mod m`
  - Avoid m = 2ᵖ (h(k) just uses p lowest-order bits)
  - Choose m as prime not too close to power of 2
  - Example: m=12, k=100 → h(k) = 100 mod 12 = 4
- **Multiplication method:** `h(k) = ⌊m · (kA mod 1)⌋ = ⌊m · frac(kA)⌋`
  - Steps: (1) multiply k by constant A (0 < A < 1), (2) extract fractional part, (3) multiply by m, take floor
  - Knuth's suggested value: A ≈ 0.6180339887 (golden ratio conjugate)
- **Interpreting keys:** non-numeric keys (e.g., strings) interpreted as integers in suitable radix notation

### Collision Handling — Open Addressing
- All elements occupy hash table itself (no external lists)
- Each entry contains element or NIL; load factor α = n/m ≤ 1
- **Probing:** systematically examine slots until empty slot found or element located
- Probe sequence depends on key and probe number: `h: U × {0, 1, ..., m-1} → {0, 1, ..., m-1}`
- Probe sequence `<h(k,0), h(k,1), ..., h(k,m-1)>` must be permutation of `<0, 1, ..., m-1>`
- **HASH-INSERT:** probe for empty slot, insert key; returns slot number or error if full
- **HASH-SEARCH:** probe for key; returns slot j if found, NIL if not
- **HASH-DELETE:** cannot simply set slot to NIL (breaks probe chains); use special DELETED marker
  - HASH-INSERT treats DELETED as empty (can insert there)
  - HASH-SEARCH treats DELETED as occupied (keeps probing)

### Probing Techniques
- **Linear probing:** `h(k, i) = (h'(k) + i) mod m` for i = 0, 1, ..., m-1
  - Easy to implement; suffers from **primary clustering** (long runs of occupied slots build up)
- **Quadratic probing:** `h(k, i) = (h'(k) + c₁i + c₂i²) mod m` where c₁, c₂ > 0
  - Milder clustering (**secondary clustering**); does not always generate full permutation
- **Double hashing:** `h(k, i) = (h₁(k) + i · h₂(k)) mod m`
  - Best method for open addressing; produces permutations with characteristics of random permutations
  - h₂(k) must be relatively prime to m (e.g., h₂ returns odd values when m is power of 2)

**Complexity:**

| Operation | Average | Worst |
|-----------|---------|-------|
| Search/Insert/Delete (chaining) | O(1 + α) | O(n) |
| Search (open addressing, unsuccessful) | O(1/(1-α)) | O(n) |

**Key Concepts:**
- Simple uniform hashing: each key equally likely to hash to any slot
- Primary clustering (linear probing): long occupied runs increase search time
- Secondary clustering (quadratic probing): keys hashing to same slot follow same probe sequence
- Load factor α = n/m; chaining α can exceed 1; open addressing α ≤ 1
- DELETED marker essential for open addressing deletion
- Chaining vs open addressing: chaining when key count unknown; open addressing when memory is tight

---

## Lecture 9: Greedy Algorithm

**Topics:**
- Greedy algorithm: always makes locally optimal choice, hoping for globally optimal solution
- For many optimisation problems, greedy suffices (simpler than DP overkill)
- Algorithm design paradigms recap: D&C (no overlapping subproblems), DP (overlapping subproblems), Greedy (locally optimal decision)

### Properties Qualifying for Greedy Solution
1. **Greedy-choice property:** globally optimal solution can be assembled from locally optimal choices
2. **Optimal substructure:** optimal solution to problem contains optimal solutions to subproblems

### Elements of the Greedy Strategy (6 steps)
1. Determine optimal substructure of problem
2. Develop recursive solution
3. Show that greedy choice leaves only one subproblem remaining
4. Prove greedy choice is always safe (steps 3 and 4 can occur in either order)
5. Develop recursive algorithm implementing greedy strategy
6. Convert recursive algorithm to iterative algorithm

### Activity-Selection Problem
- Schedule competing activities requiring exclusive use of common resource (e.g., lecture hall)
- Set S = {a₁, a₂, ..., aₙ} of n activities; each aᵢ has start time sᵢ and finish time fᵢ (0 ≤ sᵢ < fᵢ < ∞)
- Activities aᵢ and aⱼ compatible if intervals don't overlap: sᵢ ≥ fⱼ or sⱼ ≥ fᵢ
- Goal: select maximum-size subset of mutually compatible activities
- Activities sorted in monotonically increasing order of finish times: f₁ ≤ f₂ ≤ ... ≤ fₙ

**Example (11 activities):**

| i | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| sᵢ | 1 | 3 | 0 | 5 | 3 | 5 | 6 | 8 | 8 | 2 | 12 |
| fᵢ | 4 | 5 | 6 | 7 | 9 | 9 | 10 | 11 | 12 | 14 | 16 |

- Greedy strategies compared:
  - Earliest start time: {a₁, a₉, a₁₁} → 3 activities (not optimal)
  - Shorter duration: may fail on overlapping short activities
  - **Earliest finish time: {a₁, a₄, a₈, a₁₁}** → 4 activities (optimal!)
  - Another largest subset: {a₂, a₄, a₉, a₁₁}
- GREEDY-ACTIVITY-SELECTOR: O(n) time (assuming sorted by finish time)

### Huffman Coding
- Compresses data effectively: 20%–90% savings typical
- Uses frequency table to build optimal variable-length binary codes
- **Fixed-length vs variable-length example** (100,000-character file, 6 characters a–f):

| | a | b | c | d | e | f |
|---|---|---|---|---|---|---|
| Frequency (thousands) | 45 | 13 | 12 | 16 | 9 | 5 |
| Fixed-length codeword | 000 | 001 | 010 | 011 | 100 | 101 |
| Variable-length codeword | 0 | 101 | 100 | 111 | 1101 | 1100 |

- Fixed-length: 3 bits × 100,000 = 300,000 bits
- Variable-length: (45×1 + 13×3 + 12×3 + 16×3 + 9×4 + 5×4) × 1000 = **224,000 bits** (25% savings)
- **Prefix codes:** no codeword is a prefix of another — ensures unambiguous decoding
- Encoding: concatenate codewords (e.g., "abca" → 0 · 101 · 100 · 0 = 01011000)
- **Huffman tree construction:** greedy merge two lowest-frequency nodes repeatedly
- Total running time: **O(n log n)** (n characters, priority queue operations)

### Job Sequencing Problem
- Set of jobs, each with deadline and profit; each job takes 1 unit of time; maximise total profit
- Only one job can be scheduled at a time

**Example:**

| Job | A | B | C | D | E |
|-----|---|---|---|---|---|
| Deadline | 2 | 1 | 2 | 1 | 3 |
| Profit | 100 | 20 | 30 | 25 | 15 |

- Greedy: sort by profit (descending), place each job in latest available slot before its deadline

### Where Greedy Fails vs Succeeds

| Problem | Greedy Choice | Works? | Why? |
|---------|--------------|--------|------|
| 0-1 Knapsack | Highest value/weight first | No | Items cannot be split; combinations matter |
| Fractional Knapsack | Highest value/weight first | Yes | Items can be split |
| Activity Selection | Earliest finish time first | Yes | Leaves maximum room for future activities |
| Huffman Coding | Merge two lowest frequencies | Yes | Rare characters safely receive longer codes |
| Job Sequencing | Highest profit, place latest before deadline | Yes | Preserves earlier slots for tighter deadlines |

**Algorithms & Complexity:**

| Algorithm | Time Complexity | Greedy Choice |
|-----------|----------------|---------------|
| Activity Selection | O(n) (if sorted by finish) | Earliest finish time first |
| Huffman Coding | O(n log n) | Merge lowest frequencies |
| Job Sequencing | O(n²) | Highest profit, place latest before deadline |
| Fractional Knapsack | O(n log n) | Highest value/weight ratio |
| 0-1 Knapsack | — | Greedy fails |

**Key Concepts:**
- Greedy-choice property + optimal substructure → greedy works
- Locally optimal ≠ globally optimal (0-1 knapsack fails, fractional knapsack succeeds)
- Prefix codes ensure unambiguous decoding; Huffman tree gives optimal prefix code
- Activity selection: earliest finish time leaves maximum room for remaining activities

---

## Lecture 10: Dynamic Programming

**Topics:**
- Transition from greedy: "Last time, greedy can fail. Today, what to do when greedy is not enough."
- DP vs greedy: greedy asks "Which item looks best now?"; DP asks "What is the best solution for this capacity, using these items?"
- DP solves optimisation problems by breaking into simpler subproblems with **overlapping subproblems** (subproblems share subsubproblems)
- DP algorithm solves each subsubproblem once, saves answer in table → avoids recomputation
- Divide-and-conquer does more work than necessary when subproblems overlap

### Four Steps of DP
1. **Characterise** structure of optimal solution
2. **Recursively define** value of optimal solution
3. **Compute** value of optimal solution (typically bottom-up / tabulation)
4. **Construct** optimal solution from computed information (traceback)

### Memoization vs Tabulation
- **Memoization (Top-Down):** recursive procedure modified to save results; checks if subproblem already solved before computing
- **Tabulation (Bottom-Up):** solve subproblems in size order (smallest to largest); when solving subproblem, all smaller subproblems already solved
- Both yield same asymptotic running time; bottom-up often has better constant factors (less procedure call overhead)

### Example: Fibonacci Numbers
- Naive recursive: `fib(n) = fib(n-1) + fib(n-2)`, base cases fib(0)=0, fib(1)=1
- Recursion tree for fib(5) shows massive overlap: fib(2) computed 3 times, fib(3) computed 2 times
- Naive recurrence: `T(n) = 2T(n-1) + 1` → **O(2ⁿ)**

```
fib(5)
├── fib(4)
│   ├── fib(3)
│   │   ├── fib(2) → fib(1) + fib(0)
│   │   └── fib(1)
│   └── fib(2) → fib(1) + fib(0)       ← redundant
└── fib(3)                              ← redundant
    ├── fib(2) → fib(1) + fib(0)        ← redundant
    └── fib(1)
```

- **Top-down with memoization:** save fib(n) in memo[n]; check memo before computing → **O(n)**
- **Bottom-up tabulation:** compute fib(2), fib(3), ..., fib(n) iteratively → **O(n)**

### Example: Rod Cutting Problem
- Given rod of length n and price table pᵢ for i = 1, 2, ..., n; maximise revenue by cutting
- 2ⁿ⁻¹ different ways to cut (cut or not at each inch mark)
- Optimal decomposition into pieces i₁, i₂, ..., iₖ: `rₙ = pᵢ₁ + pᵢ₂ + ... + pᵢₖ`

**Example (n = 4):**
- Cut into two 2-inch pieces: p₂ + p₂ = 5 + 5 = 10 (optimal)
- Naive CUT-ROD recursive: exponential (recursion tree branches exponentially)
- **DP (memoization or tabulation): T(n) = Θ(n²)**
- DP transforms exponential-time solution to polynomial time
- Key insight: time-memory trade-off — DP uses additional memory to save computation time

### Example: 0-1 Knapsack Problem
- Thief robs store; knapsack capacity W = 8; n = 4 items:

| Item (i) | 1 | 2 | 3 | 4 |
|----------|---|---|---|---|
| Value vᵢ | 1 | 2 | 5 | 6 |
| Weight wᵢ | 2 | 3 | 4 | 5 |

- Construct table V[0..n, 0..W] where V[i,w] = max value using subset of items {1..i} with weight ≤ w
- **Recurrence:**
  - Base: V[0, w] = 0 for all w
  - If wᵢ > w: V[i, w] = V[i-1, w] (item too heavy)
  - Else: V[i, w] = max(V[i-1, w], vᵢ + V[i-1, w-wᵢ]) (take or leave item i)
- **Bottom-up table (W = 8):**

| i | vᵢ | wᵢ | w=0 | w=1 | w=2 | w=3 | w=4 | w=5 | w=6 | w=7 | w=8 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | — | — | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | 1 | 2 | 0 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| 2 | 2 | 3 | 0 | 0 | 1 | 2 | 2 | 3 | 3 | 3 | 3 |
| 3 | 5 | 4 | 0 | 0 | 1 | 2 | 5 | 5 | 6 | 7 | 7 |
| 4 | 6 | 5 | 0 | 0 | 1 | 2 | 5 | 6 | 6 | 7 | 8 |

- Maximum value: V[4, 8] = **8**
- **Traceback to find items:** start at V[n, W]; if V[i, w] ≠ V[i-1, w] then item i is included; update w ← w - wᵢ; move to row i-1
- Items included: {2, 4} (weights 3 + 5 = 8, values 2 + 6 = 8)
- **Time complexity: O(nW)** — pseudo-polynomial (polynomial in n and W, but W is exponential in input size log W)

**Algorithms & Complexity:**

| Algorithm | Naive | DP |
|-----------|-------|-----|
| Fibonacci | O(2ⁿ) | O(n) |
| Rod Cutting | O(2ⁿ) | O(n²) |
| 0-1 Knapsack | O(2ⁿ) | O(nW) |

**Key Concepts:**
- 4 steps of DP: characterise → define recurrence → compute bottom-up → traceback
- Time-memory trade-off: DP uses extra space (table) to save computation time
- Overlapping subproblems: same subsubproblems solved repeatedly → memoise/tabulate
- Optimal substructure: optimal solution contains optimal subproblem solutions
- Recurrence + table + traceback pattern
- DP applicable when greedy fails (0-1 knapsack: items can't be split)

---

## Lecture 11: Graph Algorithms

**Topics:**
- Graph terminology (V, E, neighbors, incident, weight) and types (directed, undirected, weighted, bipartite, DAG)
- Graph representation: adjacency matrix (Θ(V²) space) vs adjacency list (Θ(V+E) space)
- Connected components, free tree, acyclic graphs
- Graph traversal: BFS (queue, level-by-level, Θ(V+E)) vs DFS (stack/recursion, depth-first, Θ(V+E))
- BFS applications: shortest path in unweighted graphs
- DFS applications: cycle detection, topological sorting
- Topological sorting: linear ordering in DAG; algorithm uses DFS finishing times (insert finished vertices onto front of linked list)
- Minimum Spanning Tree: generic greedy method (loop invariant, safe edges)
- Kruskal's algorithm: disjoint-set data structure (MAKE-SET, FIND-SET, UNION), O(E log V)
- Prim's algorithm: grows single tree using min-priority queue (v.key attribute), similar to Dijkstra's, O(E log V)
- Shortest path: relaxation technique
- Dijkstra's algorithm: nonnegative weights, O(V²)
- Bellman-Ford algorithm: handles negative weights, detects negative-weight cycles (returns boolean), O(VE)
- All-pairs shortest paths: Floyd-Warshall (DP formulation, O(V³)), Johnson's algorithm (adds zero-weight vertex, reweighting, run Dijkstra on every node)
- Algorithm choice guide: BFS/DFS for traversal, Topological Sort for dependency, Prim/Kruskal for MST, Dijkstra/Bellman-Ford for single-source shortest, Floyd-Warshall for all-pairs

**Algorithms & Complexity:**

| Algorithm | Time Complexity |
|-----------|----------------|
| BFS / DFS | O(V + E) |
| Topological Sort | O(V + E) |
| Kruskal's MST | O(E log V) |
| Prim's MST | O(E log V) |
| Dijkstra's | O(V²) |
| Bellman-Ford | O(VE) |
| Floyd-Warshall | O(V³) |

**Key Concepts:**
- Relaxation, disjoint-set (union-find) with MAKE-SET/FIND-SET/UNION, safe edges and loop invariant, negative-weight cycle detection, adjacency matrix vs list space trade-offs, DFS-based topological sort via finishing times, DP formulation for all-pairs shortest paths

---

## Lecture 12: Swarm Intelligence

**Topics:**
- Swarm Intelligence (SI): collective behaviour of decentralized, self-organized systems composed of numerous entities (agents) interacting locally with each other and their environment
- Inspired by natural swarms: ant colonies, bird flocks, fish schools, bee hives
- Agents are simple and homogeneous; complex global behaviour emerges from simple local rules

### Five Principles of SI
1. **Awareness:** each member must be aware of surroundings and abilities
2. **Autonomy:** self-coordinate; each member operates as autonomous master (not slave)
3. **Solidarity:** when task completed, members autonomously look for new task
4. **Expandability:** system permits dynamic expansion; members seamlessly aggregated
5. **Resiliency:** when members removed, system self-heals

### Key Characteristics
- **Decentralization:** no central control; agents added/removed without affecting overall performance
- **Self-Organization:** order emerges from local interactions, not external direction
- **Adaptability:** respond to environmental changes without explicit programming
- **Emergence:** complex global patterns arise from simple local rules

### SI Components
1. **Population of agents/particles**
2. **Interactions and feedback:** agents interact with environment; fitness function evaluates each agent; feedback guides future actions → adaptation and learning
3. **Communication:** agents exchange information with neighbours (direct or indirect); share knowledge, coordinate actions, influence behaviours

### Ant Colony Optimization (ACO)
- Inspired by foraging behaviour of ants finding shortest path between nest and food
- Mechanism:
  - Each ant leaves pheromone trail while searching
  - Ant finding food returns to nest, leaves stronger pheromone trail
  - Other ants more likely to follow stronger pheromone paths
  - Over time: most efficient paths accumulate strong pheromones; inefficient paths abandoned (evaporation)
- Pheromone evaporation prevents premature convergence to suboptimal solutions
- **Applications:** combinatorial optimisation — TSP, vehicle routing, network routing
- **Key features:** pheromone trail updates, evaporation, heuristic information utilisation
- **Suitability:** discrete problems with solution paths, network routing

### Particle Swarm Optimization (PSO)
- Inspired by social behaviour of bird flocking / fish schooling
- Each particle has:
  - Position in multi-dimensional search space
  - Velocity (updated based on personal best and global best)
  - Fitness value
- Mechanism: particles learn from own experience (personal best) and swarm experience (global best) to search for global optima
- Balances exploration (random movement) and exploitation (best-known positions)
- **Applications:** continuous optimisation — function optimisation, parameter tuning
- **Key features:** velocity updates, individual/global best positions, neighbourhood search
- **Suitability:** continuous optimisation, function optimisation

### Artificial Bee Colony Algorithm (ABC)
- Based on honeybee foraging behaviour
- Three groups of bees:
  - **Scout bees:** discover food source positions randomly
  - **Employed bees:** exploit known food sources (from scouts)
  - **Onlooker bees:** evaluate food quality based on information shared by employed bees
- Balances exploration (scout bees) and exploitation (employed/onlooker bees)
- **Applications:** numerical optimisation, scheduling, feature selection
- **Key features:** employed/onlooker/scout bees, food source exploitation, scout bee exploration
- **Suitability:** various optimisation problems; limited by specific constraints

### ACO vs PSO vs ABC Comparison

| Aspect | ACO | PSO | ABC |
|--------|-----|-----|-----|
| Inspiration | Ant foraging | Bird flocks / fish schools | Honeybee foraging |
| Mechanism | Pheromone trails, heuristic info | Velocity updates, personal/global best | Employed/onlooker/scout bees |
| Exploration vs Exploitation | Balances via pheromone levels | Balances via random movement + best positions | Balances via scout bees + employed/onlooker bees |
| Handling Constraints | Adaptable, may need specific techniques | Can incorporate into problem formulation | May require adaptations |
| Applications | TSP, vehicle routing, network routing | Function optimisation, parameter tuning | Numerical optimisation, scheduling, feature selection |
| Suitability | Discrete problems with paths | Continuous optimisation | Various optimisation problems |

### Advantages of SI
- **Adaptability:** adapt to environment changes without explicit programming
- **Robustness:** decentralised control + redundancy → resilient to individual failures
- **Efficiency in Exploration:** explore search spaces efficiently; find near-optimal solutions
- **Parallelism:** agents operate independently → parallel computation
- **Simplicity:** relatively simple to implement yet produce effective solutions

### Limitations of SI
- **Local Optima:** might get stuck in local optima (decentralised decision-making)
- **Convergence Speed:** may converge slowly in high-dimensional or complex spaces
- **Sensitivity to Parameters:** performance highly sensitive to parameter tuning
- **Limited Problem Scope:** not suitable for all optimisation/decision-making tasks
- **Lack of Explanation:** often produce solutions without clear explanation of how solution was reached

### Applications of SI Algorithms
- Optimisation Problems
- Robotics and Automation
- Network Routing and Traffic Management
- Engineering Design and Optimisation
- Healthcare and Medicine
- Energy Management Systems
- Natural Resource Management
- Telecommunication and IoT Networks
- Supply Chain and Logistics

**Key Concepts:**
- Decentralization, self-organization, adaptability, emergence
- Pheromone trails and evaporation (ACO), velocity and best-position updates (PSO), scout/employed/onlooker bees (ABC)
- Exploration vs exploitation trade-off
- Swarm components: population, interaction/feedback, communication
- SI principles: Awareness, Autonomy, Solidarity, Expandability, Resiliency
- Other SI algorithms: Bacterial Foraging (BFOA), Firefly (FA), Cuckoo Search (CS), Bat (BA), Fish School Search (FSS), Wolf Search (WSA), Grasshopper Optimisation (GOA), Social Spider (SSO), Butterfly Optimisation (BOA)
