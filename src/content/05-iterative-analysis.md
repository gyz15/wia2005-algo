# Analysis of Iterative Algorithms

Iterative algorithms use looping statements (`for`, `while`, `do-while`) to repeat the same steps.

## How to Analyse

To determine the higher-order term, calculate the number of times a statement is executed by examining:
- Operations
- Comparisons
- Loop pointer references
- Function calls

## Examples

### Example 1: Single Loop

```python
def function1():
    for i in range(1, n, 1):
        print("Hello world")
```

**Analysis:** The loop runs **n times**

**Complexity:** O(n)

---

### Example 2: Nested Loops (Independent)

```python
def function2():
    for i in range(1, n, 1):
        for j in range(1, n, 1):
            print("Hello world")
```

**Analysis:**
- Outer loop: n times
- Inner loop: n times

**Complexity:** O(n²)

---

### Example 3: Nested Loops with Logarithmic Inner Loop

```python
def function3():
    for i in range(n/2, n, 1):
        for j in range(n/2, n, 1):
            for k in range(1, n, k*2):
                print("Hello world")
```

**Analysis:**
- Loop 1: n/2 times
- Loop 2: n/2 times
- Loop 3: log₂(n) times (k doubles each iteration)

**Complexity:** O(n² log n)

---

### Example 4: Single Loop

```python
def A():
    for i in range(n):
        print("Hello")
```

**Complexity:** O(n)

---

### Example 5: Two Nested Loops

```python
def A():
    for i in range(n):
        for j in range(n):
            print("Hello")
```

**Complexity:** O(n²)

---

### Example 6: While Loop with Incremental Sum

```python
def A():
    i = 1, s = 1
    while (s <= n):
        i++
        s = s + i
        print("Hello")
```

**Analysis:** The sum s grows as 1, 3, 6, 10, ... (triangular numbers). The loop runs until s > n, which happens after approximately √(2n) iterations.

**Complexity:** O(√n)

---

### Example 7: Nested Loops with Dependent Inner Loop

```python
def A():
    for i in range(1, n, 1):
        for j in range(1, i, 1):
            for k in range(1, 100, 1):
                print("Hello")
```

**Analysis:**
- Outer loop: n times
- Middle loop: depends on i (1 to n-1)
- Inner loop: constant 100 times

The middle loop runs 1 + 2 + 3 + ... + (n-1) = n(n-1)/2 times

**Complexity:** O(n²)

---

### Example 8: Nested Loops with Quadratic Middle Loop

```python
def A():
    for i in range(1, n, 1):
        for j in range(1, i*i, 1):
            for k in range(1, n/2, 1):
                print("Hello")
```

**Analysis:**
- Outer loop: n times
- Middle loop: i² times (varies from 1 to n²)
- Inner loop: n/2 times

Total ≈ Σ(i²) × n/2 for i from 1 to n ≈ (n³/3) × n/2

**Complexity:** O(n⁴)

---

### Example 9: Logarithmic Loop

```python
def A():
    for i in range(1, n, i*2):
        print("Hello")
```

**Analysis:** i doubles each iteration: 1, 2, 4, 8, ..., until i > n

**Complexity:** O(log n)

---

### Example 10: Three Independent Loops

```python
def A():
    for i in range(n/2, n, 1):
        for j in range(1, n/2, 1):
            for k in range(1, n, k*2):
                print("Hello")
```

**Analysis:** Since there's no dependency among the 3 loops:
- Loop 1: n/2 times
- Loop 2: n/2 times
- Loop 3: log₂(n) times

Total = (n/2) × (n/2) × log₂(n) = n²log(n)/4

**Complexity:** O(n² log n)

---

### Example 11: Nested Loops with Multiplicative Increments

```python
def A():
    for i in range(n/2, n, i):
        for j in range(1, n, 2*j):
            for k in range(1, n, k*2):
                print("Hello")
```

**Analysis:**
- Loop 1: i multiplies (logarithmic iterations)
- Loop 2: j doubles (logarithmic iterations)
- Loop 3: k doubles (logarithmic iterations)

**Complexity:** O(log³ n)

---

### Example 12: Dependent Nested Loops

```python
def A():
    for i in range(1, n, 1):
        for j in range(1, n, j+i):
            print("Hello")
```

**Analysis:** The inner loop increment depends on the outer loop variable i.

**Complexity:** O(n log n)

---

### Example 13: While Loop with Exponential Growth

```python
def A():
    n = 2
    for i in range(1, n, 1):
        j = 2
        while (j <= n):
            j = j * j
            print("Hello")
```

**Analysis:** j grows as 2, 4, 16, 256, ... (j = j², so j = 2^(2^k))

The while loop runs log(log(n)) times.

**Complexity:** O(n log log n)

---

## Summary Table

| Example | Pattern | Complexity |
|---------|---------|------------|
| 1 | Single loop | O(n) |
| 2 | Two nested loops | O(n²) |
| 3 | Two loops + logarithmic | O(n² log n) |
| 4 | Single loop | O(n) |
| 5 | Two nested loops | O(n²) |
| 6 | Sum grows quadratically | O(√n) |
| 7 | Dependent + constant | O(n²) |
| 8 | Quadratic middle loop | O(n⁴) |
| 9 | Multiplicative increment | O(log n) |
| 10 | Three independent loops | O(n² log n) |
| 11 | Three logarithmic loops | O(log³ n) |
| 12 | Dependent increment | O(n log n) |
| 13 | Exponential growth in while | O(n log log n) |
