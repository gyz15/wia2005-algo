# What is an Algorithm?

An algorithm is any well-defined computational procedure that takes some value, or set of values, as **input** and produces some value, or set of values, as **output**.

We can also view an algorithm as a tool for solving a well-specified computational problem.

## Why Study Algorithms?

Algorithms have a broad and far-reaching impact across many domains:

- **Internet & Web** — search, packet routing, distributed file sharing
- **Biology** — human genome project, protein folding
- **Computers** — circuit layout, file systems, compilers
- **Computer Graphics** — movies, video games, virtual reality
- **Security** — cell phones, e-commerce, voting machines
- **Multimedia** — MP3, JPG, DivX, HDTV, face recognition
- **Social Networks** — recommendations, news feeds, advertisements
- **Physics** — N-body simulation, particle collision simulation

### Key Reasons

- Algorithms help us understand **scalability**
- Performance often draws the line between what is **feasible** and what is **impossible**
- Algorithmic mathematics provides a **language** for talking about program behavior
- Performance is the **currency** of computing
- The lessons of program performance **generalize** to other computing resources

## Properties of an Algorithm

An algorithm possesses the following properties:

1. **Correctness** — It must be correct
2. **Concrete steps** — It must be composed of a series of concrete steps
3. **No ambiguity** — There can be no ambiguity as to which step will be performed next
4. **Finiteness** — It must be composed of a finite number of steps
5. **Termination** — It must terminate

> A **computer program** is an instance, or concrete representation, of an algorithm in some programming language.

## Analysing an Algorithm

An algorithm can be analysed for different properties:

- **Time**
- **Space**
- Network consumption
- Power consumption
- CPU registers

> For this course, we focus only on **time analysis**.

## Comparing Algorithm Performance

### Example 1: Summing numbers (Python)

**Code 1** — Loop-based:
```python
sum = 0
for index in range(201):
    sum = sum + index
print(sum)
```

**Code 2** — Formula-based:
```python
sum = (200 / 2) * (200 + 1)
```

### Example 2: Reversing a string (JavaScript)

**Code 1** — Manual loop:
```javascript
function reverse(s) {
  var o = '';
  for (var i = s.length - 1; i >= 0; i--)
    o += s[i];
  return o;
}
```

**Code 2** — Built-in methods:
```javascript
function reverse(s) {
  return s.split('').reverse().join('');
}
```

### The Problem with Empirical Comparison

Running both programs and timing them has limitations:
- One code may be better on certain inputs but worse on others
- One code may be better on one machine but worse on another

Instead, we **formally analyse** algorithms based on running time (or space) in terms of the **input size**, using **asymptotic analysis** with **asymptotic notation**.

This avoids difficulties of generalising about code performance that is independent from implementation language and platform-specific execution time.

## Representing Algorithms

### Pseudocode

Pseudocode is an informal representation to describe algorithms. It uses conventional structure (intended for reading by humans) which is similar to programming language, but omits machine essentials such as:
- Variable declarations
- System-specific codes

**Purpose:**
- Make comprehension of algorithm easier (human readable)
- Describe an implementation-independent algorithm

## Types of Algorithms

Algorithms can be categorised into two types:

1. **Iterative** — uses looping statements (`for`, `while`, `do-while`) to repeat steps
2. **Recursive** — calls itself with modified input

> Problems that can be solved iteratively can also be solved recursively, and vice versa. But the time complexity analysis is **different** for each.
