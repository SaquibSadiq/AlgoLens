import { SortingAlgorithmId } from "./types";

export type SortStep =
  | { type: "compare"; indices: [number, number] }
  | { type: "swap"; indices: [number, number]; newArray: number[] }
  | { type: "overwrite"; index: number; value: number; newArray: number[] }
  | { type: "sorted"; indices: number[] }
  | { type: "memory"; bytes: number; description: string };

// 1. Bubble Sort
export function* bubbleSortGen(arr: number[]): Generator<SortStep, void, unknown> {
  const a = [...arr];
  const n = a.length;
  const sorted: number[] = [];

  yield { type: "memory", bytes: 32, description: "O(1) auxiliary space" };

  for (let i = 0; i < n; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      yield { type: "compare", indices: [j, j + 1] };
      if (a[j] > a[j + 1]) {
        const temp = a[j];
        a[j] = a[j + 1];
        a[j + 1] = temp;
        swapped = true;
        yield { type: "swap", indices: [j, j + 1], newArray: [...a] };
      }
    }
    sorted.push(n - 1 - i);
    yield { type: "sorted", indices: [...sorted] };
    if (!swapped) {
      for (let k = 0; k < n - 1 - i; k++) sorted.push(k);
      yield { type: "sorted", indices: [...sorted] };
      break;
    }
  }
}

// 2. Selection Sort
export function* selectionSortGen(arr: number[]): Generator<SortStep, void, unknown> {
  const a = [...arr];
  const n = a.length;
  const sorted: number[] = [];

  yield { type: "memory", bytes: 32, description: "O(1) in-place space" };

  for (let i = 0; i < n; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      yield { type: "compare", indices: [minIdx, j] };
      if (a[j] < a[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      const temp = a[i];
      a[i] = a[minIdx];
      a[minIdx] = temp;
      yield { type: "swap", indices: [i, minIdx], newArray: [...a] };
    }
    sorted.push(i);
    yield { type: "sorted", indices: [...sorted] };
  }
}

// 3. Insertion Sort
export function* insertionSortGen(arr: number[]): Generator<SortStep, void, unknown> {
  const a = [...arr];
  const n = a.length;
  const sorted: number[] = [0];

  yield { type: "memory", bytes: 32, description: "O(1) in-place space" };
  yield { type: "sorted", indices: [...sorted] };

  for (let i = 1; i < n; i++) {
    const key = a[i];
    let j = i - 1;

    while (j >= 0) {
      yield { type: "compare", indices: [j, j + 1] };
      if (a[j] > key) {
        a[j + 1] = a[j];
        yield { type: "overwrite", index: j + 1, value: a[j], newArray: [...a] };
        j--;
      } else {
        break;
      }
    }
    a[j + 1] = key;
    yield { type: "overwrite", index: j + 1, value: key, newArray: [...a] };

    sorted.push(i);
    yield { type: "sorted", indices: Array.from({ length: i + 1 }, (_, idx) => idx) };
  }
}

// 4. Quick Sort
export function* quickSortGen(arr: number[]): Generator<SortStep, void, unknown> {
  const a = [...arr];
  const sorted = new Set<number>();

  function* partition(
    low: number,
    high: number,
    depth: number
  ): Generator<SortStep, number, unknown> {
    yield {
      type: "memory",
      bytes: (depth + 1) * 64,
      description: `O(log N) stack depth: ${depth + 1} frames`,
    };

    const pivot = a[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      yield { type: "compare", indices: [j, high] };
      if (a[j] < pivot) {
        i++;
        const temp = a[i];
        a[i] = a[j];
        a[j] = temp;
        yield { type: "swap", indices: [i, j], newArray: [...a] };
      }
    }

    const temp = a[i + 1];
    a[i + 1] = a[high];
    a[high] = temp;
    yield { type: "swap", indices: [i + 1, high], newArray: [...a] };

    sorted.add(i + 1);
    yield { type: "sorted", indices: Array.from(sorted) };

    return i + 1;
  }

  function* qsort(low: number, high: number, depth: number): Generator<SortStep, void, unknown> {
    if (low <= high) {
      if (low === high) {
        sorted.add(low);
        yield { type: "sorted", indices: Array.from(sorted) };
        return;
      }
      const pi = yield* partition(low, high, depth);
      yield* qsort(low, pi - 1, depth + 1);
      yield* qsort(pi + 1, high, depth + 1);
    }
  }

  yield* qsort(0, a.length - 1, 0);
  yield { type: "sorted", indices: Array.from({ length: a.length }, (_, idx) => idx) };
}

// 5. Merge Sort
export function* mergeSortGen(arr: number[]): Generator<SortStep, void, unknown> {
  const a = [...arr];
  const n = a.length;
  const sorted = new Set<number>();

  yield {
    type: "memory",
    bytes: n * 4,
    description: `O(N) aux buffer: ${n * 4} bytes`,
  };

  function* merge(
    start: number,
    mid: number,
    end: number
  ): Generator<SortStep, void, unknown> {
    const temp: number[] = [];
    let i = start;
    let j = mid + 1;

    while (i <= mid && j <= end) {
      yield { type: "compare", indices: [i, j] };
      if (a[i] <= a[j]) {
        temp.push(a[i]);
        i++;
      } else {
        temp.push(a[j]);
        j++;
      }
    }

    while (i <= mid) {
      temp.push(a[i]);
      i++;
    }
    while (j <= end) {
      temp.push(a[j]);
      j++;
    }

    for (let k = 0; k < temp.length; k++) {
      a[start + k] = temp[k];
      yield { type: "overwrite", index: start + k, value: temp[k], newArray: [...a] };
      if (start === 0 && end === n - 1) {
        sorted.add(start + k);
        yield { type: "sorted", indices: Array.from(sorted) };
      }
    }
  }

  function* msort(start: number, end: number): Generator<SortStep, void, unknown> {
    if (start < end) {
      const mid = Math.floor((start + end) / 2);
      yield* msort(start, mid);
      yield* msort(mid + 1, end);
      yield* merge(start, mid, end);
    }
  }

  yield* msort(0, n - 1);
  yield { type: "sorted", indices: Array.from({ length: n }, (_, idx) => idx) };
}

// 6. Heap Sort
export function* heapSortGen(arr: number[]): Generator<SortStep, void, unknown> {
  const a = [...arr];
  const n = a.length;
  const sorted = new Set<number>();

  yield { type: "memory", bytes: 32, description: "O(1) in-place binary heap" };

  function* siftDown(length: number, i: number): Generator<SortStep, void, unknown> {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < length) {
      yield { type: "compare", indices: [largest, left] };
      if (a[left] > a[largest]) {
        largest = left;
      }
    }

    if (right < length) {
      yield { type: "compare", indices: [largest, right] };
      if (a[right] > a[largest]) {
        largest = right;
      }
    }

    if (largest !== i) {
      const temp = a[i];
      a[i] = a[largest];
      a[largest] = temp;
      yield { type: "swap", indices: [i, largest], newArray: [...a] };
      yield* siftDown(length, largest);
    }
  }

  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* siftDown(n, i);
  }

  // Extract from heap
  for (let i = n - 1; i > 0; i--) {
    const temp = a[0];
    a[0] = a[i];
    a[i] = temp;
    yield { type: "swap", indices: [0, i], newArray: [...a] };

    sorted.add(i);
    yield { type: "sorted", indices: Array.from(sorted) };

    yield* siftDown(i, 0);
  }

  sorted.add(0);
  yield { type: "sorted", indices: Array.from({ length: n }, (_, idx) => idx) };
}

// 7. Shell Sort
export function* shellSortGen(arr: number[]): Generator<SortStep, void, unknown> {
  const a = [...arr];
  const n = a.length;

  yield { type: "memory", bytes: 32, description: "O(1) in-place adaptive gap" };

  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < n; i++) {
      const temp = a[i];
      let j = i;

      while (j >= gap) {
        yield { type: "compare", indices: [j - gap, j] };
        if (a[j - gap] > temp) {
          a[j] = a[j - gap];
          yield { type: "overwrite", index: j, value: a[j - gap], newArray: [...a] };
          j -= gap;
        } else {
          break;
        }
      }
      a[j] = temp;
      yield { type: "overwrite", index: j, value: temp, newArray: [...a] };
    }
  }

  yield { type: "sorted", indices: Array.from({ length: n }, (_, idx) => idx) };
}

// 8. Radix Sort (LSD)
export function* radixSortGen(arr: number[]): Generator<SortStep, void, unknown> {
  const a = [...arr];
  const n = a.length;
  const maxVal = Math.max(...a, 1);

  yield {
    type: "memory",
    bytes: (n + 10) * 4,
    description: `O(N + 10) digit buckets: ${(n + 10) * 4} bytes`,
  };

  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    const buckets: number[][] = Array.from({ length: 10 }, () => []);

    for (let i = 0; i < n; i++) {
      const digit = Math.floor(a[i] / exp) % 10;
      buckets[digit].push(a[i]);
      yield { type: "compare", indices: [i, i] };
    }

    let idx = 0;
    for (let d = 0; d < 10; d++) {
      for (const val of buckets[d]) {
        a[idx] = val;
        yield { type: "overwrite", index: idx, value: val, newArray: [...a] };
        idx++;
      }
    }
  }

  yield { type: "sorted", indices: Array.from({ length: n }, (_, idx) => idx) };
}

export function createSortGenerator(
  id: SortingAlgorithmId,
  arr: number[]
): Generator<SortStep, void, unknown> {
  switch (id) {
    case "quickSort":
      return quickSortGen(arr);
    case "mergeSort":
      return mergeSortGen(arr);
    case "heapSort":
      return heapSortGen(arr);
    case "bubbleSort":
      return bubbleSortGen(arr);
    case "insertionSort":
      return insertionSortGen(arr);
    case "selectionSort":
      return selectionSortGen(arr);
    case "shellSort":
      return shellSortGen(arr);
    case "radixSort":
      return radixSortGen(arr);
  }
}
