# Asymptotic Notation

When approximating the rate of growth in asymptotic analysis, **lower-order terms** and **constant coefficients** are dropped.

## Example

Given: `f(n) = n³ + n + 5`

- **Higher-order term:** n³
- **Lower-order term:** n
- **Constant coefficient:** 5

**Result:** T(n) = Θ(n³)

## Why Drop Lower-Order Terms?

We're less interested in the exact time required by an algorithm and more in **how the time grows** as the size of input increases.

**Example:** Given worst-case time t(n) = 60n² + 5n + 1

| n | t(n) = 60n² + 5n + 1 | 60n² |
|---|----------------------|------|
| 10 | 6,051 | 6,000 |
| 100 | 600,501 | 600,000 |
| 1,000 | 60,005,001 | 60,000,000 |
| 10,000 | 6,000,050,001 | 6,000,000,000 |

As n grows, the lower-order terms become insignificant.

**Changing units** (e.g., seconds to minutes) only affects the constant coefficients, not how time grows with input size. Therefore: **T(n) = O(n²)**

---

## The Three Asymptotic Notations

### 1. Big O Notation (O) — Upper Bound

Represents the **worst-case** running time.

**Definition:** f(n) = O(g(n)) if there exist positive constants n₀ and c such that:

```
f(n) ≤ c·g(n)  for all n ≥ n₀, where n₀ ≥ 1 and c > 0
```

**Example:** Let f(n) = 3n + 2 and g(n) = n²

Is f(n) = O(g(n))?

```
3n + 2 ≤ c·n²  where c = 1 and n ≥ 4
3n + 2 ≤ n²    ✓ Proved
```

Therefore, **f(n) = O(g(n))**

**Key insight:** Regardless of the value of c, g(n) will always beat f(n) at some point (n₀).

---

### 2. Big Omega Notation (Ω) — Lower Bound

Represents the **best-case** running time.

**Definition:** f(n) = Ω(g(n)) if there exist positive constants n₀ and c such that:

```
f(n) ≥ c·g(n)  for all n ≥ n₀, where n₀ ≥ 1 and c > 0
```

**Example:** Let f(n) = 3n + 2 and g(n) = n²

Is g(n) = Ω(f(n))?

```
n² ≥ c·(3n + 2)  where c = 1 and n ≥ 4
n² ≥ 3n + 2      ✓ Proved
```

Therefore, **g(n) = Ω(f(n))**

---

### 3. Big Theta Notation (Θ) — Tight Bound

Represents the **average-case** running time (or exact growth rate).

**Definition:** f(n) = Θ(g(n)) if there exist positive constants n₀, c₁, and c₂ such that:

```
c₁·g(n) ≤ f(n) ≤ c₂·g(n)  for all n ≥ n₀, where n₀ ≥ 1 and c₁, c₂ > 0
```

**Example:** Let f(n) = 3n + 2 and g(n) = n

Is f(n) = Θ(g(n))?

**Step 1:** f(n) ≥ c₁·g(n)
```
3n + 2 ≥ c₁·n  where c₁ = 1 and n ≥ 1
3n + 2 ≥ n     ✓ Proved
```

**Step 2:** f(n) ≤ c₂·g(n)
```
3n + 2 ≤ c₂·n  where c₂ = 4 and n ≥ 1
3n + 2 ≤ 4n    ✓ Proved
```

Therefore, **f(n) = Θ(g(n))**
