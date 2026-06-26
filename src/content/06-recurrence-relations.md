# Recurrence Relations

## What is a Recurrence?

A **recurrence** is an equation (or inequality) that describes a function in terms of its own values on smaller inputs. Recurrences arise naturally in the analysis of **recursive algorithms**, particularly those using the **divide-and-conquer** paradigm.

### Properties

Every recurrence has two essential components:

1. **Base Case** — terminates the recursion (defines the value for the smallest input)
2. **Recursive Case** — defines the function's value in terms of its value on smaller inputs

### Example: Factorial

```
T(n) = 1           if n = 0     (base case)
T(n) = 1 + T(n-1)  if n > 0     (recursive case)
```

The constant work (1) plus the recursive call on n-1 gives us `T(n) = n`, which is **O(n)**.

---

## Three Methods for Solving Recurrences

### Method 1: Back Substitution (Substitution Method)

**Approach:** Guess the form of the solution, then use mathematical induction to verify.

#### Example 1: Linear Recurrence

```
T(n) = 1 + T(n-1),   T(0) = 1
```

Unrolling:
```
T(n) = 1 + T(n-1)
     = 1 + 1 + T(n-2)
     = 2 + T(n-2)
     = k + T(n-k)
```

When n - k = 0, we get k = n, so:

```
T(n) = n + T(0) = n + 1
```

**Result:** T(n) = **O(n)**

#### Example 2: Quadratic Recurrence

```
T(n) = n + T(n-1),   T(1) = 1
```

Unrolling:
```
T(n) = n + T(n-1)
     = n + (n-1) + T(n-2)
     = n + (n-1) + (n-2) + T(n-3)
     ...
     = n + (n-1) + (n-2) + ... + 2 + T(1)
     = n + (n-1) + ... + 2 + 1
     = n(n+1)/2
```

**Result:** T(n) = **O(n²)**

---

### Method 2: Recursion Tree Method

**Approach:** Draw a tree where each node represents the cost of a subproblem. Sum costs per level, then sum across all levels.

#### Example 1: T(n) = 2T(n/2) + C

```
Level 0:        C              ← cost C
              /   \
Level 1:    C/2    C/2         ← cost C (C/2 + C/2)
            / \    / \
Level 2:  C/4 C/4 C/4 C/4     ← cost C
              ...
Level log n:  1 1 1 ... 1      ← cost n (n leaves, each cost 1)
```

- Tree depth: log₂ n
- Cost per level: C
- Leaf level cost: n

Total = C × log n + n = **O(n)**

#### Example 2: T(n) = 2T(n/2) + n

```
Level 0:        n              ← cost n
              /   \
Level 1:    n/2    n/2         ← cost n
            / \    / \
Level 2:  n/4 n/4 n/4 n/4     ← cost n
              ...
Level log n:  1 1 1 ... 1      ← cost n
```

- Tree depth: log₂ n
- Cost per level: n
- Total levels (including leaves): log₂ n + 1

Total = n × (log n + 1) = **O(n log n)**

---

### Method 3: Master Method

The **Master Theorem** provides a cookbook solution for recurrences of the form:

```
T(n) = aT(n/b) + Θ(n^k · log^p(n))
```

where:
- **a ≥ 1** — number of subproblems
- **b > 1** — factor by which input size shrinks
- **k ≥ 0** — polynomial order of the non-recursive work
- **p** — real number (log exponent)

#### The Six Cases

Compare `log_b(a)` with `k`:

| Case | Condition | Result |
|------|-----------|--------|
| **1** | `log_b(a) > k` | `T(n) = Θ(n^{log_b(a)})` |
| **2a** | `log_b(a) = k`, `p > -1` | `T(n) = Θ(n^k · log^{p+1}(n))` |
| **2b** | `log_b(a) = k`, `p = -1` | `T(n) = Θ(n^k · log log n)` |
| **2c** | `log_b(a) = k`, `p < -1` | `T(n) = Θ(n^k)` |
| **3a** | `log_b(a) < k`, `p ≥ 0` | `T(n) = Θ(n^k · log^p(n))` |
| **3b** | `log_b(a) < k`, `p < 0` | `T(n) = O(n^k)` |

#### Worked Examples

**Case 1:** `16T(n/4) + n`
- a=16, b=4, k=1, p=0
- log₄(16) = 2 > 1 = k
- **T(n) = Θ(n²)**

**Case 1:** `3T(n/2) + n`
- a=3, b=2, k=1, p=0
- log₂(3) ≈ 1.58 > 1 = k
- **T(n) = Θ(n^{log₂3})** ≈ Θ(n^1.58)

**Case 2a:** `4T(n/2) + n²`
- a=4, b=2, k=2, p=0
- log₂(4) = 2 = k, p=0 > -1
- **T(n) = Θ(n² log n)**

**Case 2a:** `2T(n/2) + n log n`
- a=2, b=2, k=1, p=1
- log₂(2) = 1 = k, p=1 > -1
- **T(n) = Θ(n log² n)**

**Case 2b:** `2T(n/2) + n/log n`
- a=2, b=2, k=1, p=-1
- log₂(2) = 1 = k, p=-1
- **T(n) = Θ(n log log n)**

**Case 2c:** `2T(n/2) + n/log² n`
- a=2, b=2, k=1, p=-2
- log₂(2) = 1 = k, p=-2 < -1
- **T(n) = Θ(n)**

**Case 3a:** `6T(n/3) + n² log n`
- a=6, b=3, k=2, p=1
- log₃(6) ≈ 1.63 < 2 = k, p=1 ≥ 0
- **T(n) = Θ(n² log n)**

**Inadmissible:** `T(n) = 0.5T(n/2) + 1/n`
- a = 0.5 ≤ 1 — Master Theorem does **not** apply

---

## Connection to Algorithm Design

Recurrences directly model the running time of divide-and-conquer algorithms:

| Algorithm | Recurrence | Solution |
|-----------|-----------|----------|
| Merge Sort | T(n) = 2T(n/2) + Θ(n) | Θ(n log n) — Case 2a |
| Binary Search | T(n) = T(n/2) + Θ(1) | Θ(log n) — Case 2c |
| Strassen's Matrix | T(n) = 7T(n/2) + Θ(n²) | Θ(n^{log₂7}) ≈ Θ(n^2.81) — Case 1 |
| Maximum Subarray (D&C) | T(n) = 2T(n/2) + Θ(n) | Θ(n log n) — Case 2a |
| Naive Matrix Multiply | T(n) = 8T(n/2) + Θ(n²) | Θ(n³) — Case 1 |
