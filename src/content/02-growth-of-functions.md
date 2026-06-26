# Growth of Functions

The key property observed in algorithm analysis is the **rate of growth** (or **order of growth**) of the running time.

**Rate of growth:** The rate at which running time increases as a function of input size.

Represented as **T(n)**.

## Time Function Characteristics

From slowest to fastest growth:

| Type | Notation |
|------|----------|
| Constant | O(1) |
| Logarithmic | O(log n) |
| Square root | O(√n) |
| Linear | O(n) |
| Linearithmic | O(n log n) |
| Quadratic | O(n²) |
| Cubic | O(n³) |
| Exponential | O(2ⁿ) |

**Growth order:**
```
1 < log n < √n < n < n log n < n² < n³ < … < 2ⁿ < 3ⁿ < nⁿ
```

## Comparing Growth Rates

Given two functions:
- f(n) = n² (slower growth)
- f(n) = n³ (faster growth)

**Key insight:** When n gets large enough, an O(n²) algorithm **always** beats an O(n³) algorithm.

> **Lower growth rate = Better algorithm** (for large inputs)

However, we shouldn't ignore asymptotically slower algorithms. Real-world design situations often call for careful balancing of engineering objectives. Asymptotic analysis is a useful tool to help structure our thinking.
