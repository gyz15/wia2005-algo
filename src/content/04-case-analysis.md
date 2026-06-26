# Best, Average, and Worst-Case Analysis

Algorithm analysis typically focuses on **worst-case** running time because:
- It provides a guaranteed upper bound
- It's easier to analyse than average-case
- Average-case is used when there's no difference between best and worst

**Best-case** is often not considered during algorithm analysis.

## Example: Linear Search

Searching for key `9` in array `[5, 1, 7, 9, 2, 4]`

| Case | Scenario | Complexity |
|------|----------|------------|
| **Best** B(n) | Key is at index 1 (first position) | O(1) |
| **Worst** W(n) | Key is at the last index (n) | O(n) |
| **Average** A(n) | Key is at any index between 0 to n | O(n) |

## Why Focus on Worst-Case?

1. **Guarantee:** Worst-case provides an upper bound on running time for any input
2. **Simplicity:** Easier to compute than average-case
3. **Safety:** Ensures algorithm won't exceed time limits

## When to Consider Average-Case?

- When worst-case is rare and average performance matters
- When input distribution is known and predictable
- When best and worst cases are similar

## Insertion Sort Example

**Best case:** Array is already sorted
- Only one comparison per element
- **Complexity:** O(n)

**Worst case:** Array is reverse sorted
- Maximum comparisons and shifts
- **Complexity:** O(n²)

**Average case:** Random order
- **Complexity:** O(n²)
