import { describe, it, expect } from 'vitest';

function bubbleSort(arr: number[]): number[] {
  const a = [...arr];
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
      }
    }
  }
  return a;
}

function insertionSort(arr: number[]): number[] {
  const a = [...arr];
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = key;
  }
  return a;
}

function selectionSort(arr: number[]): number[] {
  const a = [...arr];
  for (let i = 0; i < a.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[minIdx]) minIdx = j;
    }
    if (minIdx !== i) [a[i], a[minIdx]] = [a[minIdx], a[i]];
  }
  return a;
}

function mergeSort(arr: number[]): number[] {
  const a = [...arr];
  const aux = [...arr];
  function sort(lo: number, hi: number) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    sort(lo, mid);
    sort(mid + 1, hi);
    for (let k = lo; k <= hi; k++) aux[k] = a[k];
    let i = lo, j = mid + 1;
    for (let k = lo; k <= hi; k++) {
      if (i > mid) a[k] = aux[j++];
      else if (j > hi) a[k] = aux[i++];
      else if (aux[j] < aux[i]) a[k] = aux[j++];
      else a[k] = aux[i++];
    }
  }
  sort(0, a.length - 1);
  return a;
}

function quickSort(arr: number[]): number[] {
  const a = [...arr];
  function partition(lo: number, hi: number): number {
    const pivot = a[hi];
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      if (a[j] < pivot) {
        i++;
        [a[i], a[j]] = [a[j], a[i]];
      }
    }
    [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
    return i + 1;
  }
  function sort(lo: number, hi: number) {
    if (lo >= hi) return;
    const p = partition(lo, hi);
    sort(lo, p - 1);
    sort(p + 1, hi);
  }
  sort(0, a.length - 1);
  return a;
}

function heapSort(arr: number[]): number[] {
  const a = [...arr];
  const n = a.length;
  function heapify(size: number, i: number) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    if (left < size && a[left] > a[largest]) largest = left;
    if (right < size && a[right] > a[largest]) largest = right;
    if (largest !== i) {
      [a[i], a[largest]] = [a[largest], a[i]];
      heapify(size, largest);
    }
  }
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  for (let i = n - 1; i > 0; i--) {
    [a[0], a[i]] = [a[i], a[0]];
    heapify(i, 0);
  }
  return a;
}

const algorithms = [
  { name: 'Bubble Sort', fn: bubbleSort },
  { name: 'Insertion Sort', fn: insertionSort },
  { name: 'Selection Sort', fn: selectionSort },
  { name: 'Merge Sort', fn: mergeSort },
  { name: 'Quick Sort', fn: quickSort },
  { name: 'Heap Sort', fn: heapSort },
];

const testCases: { input: number[]; expected: number[] }[] = [
  { input: [], expected: [] },
  { input: [1], expected: [1] },
  { input: [2, 1], expected: [1, 2] },
  { input: [3, 1, 4, 1, 5, 9, 2, 6], expected: [1, 1, 2, 3, 4, 5, 6, 9] },
  { input: [5, 4, 3, 2, 1], expected: [1, 2, 3, 4, 5] },
  { input: [1, 2, 3, 4, 5], expected: [1, 2, 3, 4, 5] },
  { input: Array.from({ length: 20 }, () => Math.floor(Math.random() * 100)), expected: undefined! },
];

algorithms.forEach(({ name, fn }) => {
  describe(name, () => {
    testCases.filter((tc) => tc.expected !== undefined).forEach(({ input, expected }) => {
      it(`sorts [${input.join(', ')}]`, () => {
        expect(fn(input)).toEqual(expected);
      });
    });

    it('sorts random array', () => {
      const random = Array.from({ length: 20 }, () => Math.floor(Math.random() * 100));
      const result = fn(random);
      expect(result).toHaveLength(random.length);
      for (let i = 1; i < result.length; i++) {
        expect(result[i]).toBeGreaterThanOrEqual(result[i - 1]);
      }
    });
  });
});
