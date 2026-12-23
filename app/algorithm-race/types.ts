export type SortingAlgorithmId =
  | "quickSort"
  | "mergeSort"
  | "heapSort"
  | "bubbleSort"
  | "insertionSort"
  | "selectionSort"
  | "shellSort"
  | "radixSort";

export interface SortingAlgorithmMeta {
  id: SortingAlgorithmId;
  name: string;
  bestTime: string;
  avgTime: string;
  worstTime: string;
  spaceComplexity: string;
  stable: boolean;
  description: string;
}

export const SORTING_ALGORITHMS: Record<SortingAlgorithmId, SortingAlgorithmMeta> = {
  quickSort: {
    id: "quickSort",
    name: "Quick Sort",
    bestTime: "O(N log N)",
    avgTime: "O(N log N)",
    worstTime: "O(N²)",
    spaceComplexity: "O(log N)",
    stable: false,
    description: "Divide-and-conquer pivot partitioning algorithm. Extremely cache-efficient.",
  },
  mergeSort: {
    id: "mergeSort",
    name: "Merge Sort",
    bestTime: "O(N log N)",
    avgTime: "O(N log N)",
    worstTime: "O(N log N)",
    spaceComplexity: "O(N)",
    stable: true,
    description: "Stable divide-and-conquer algorithm with guaranteed O(N log N) performance.",
  },
  heapSort: {
    id: "heapSort",
    name: "Heap Sort",
    bestTime: "O(N log N)",
    avgTime: "O(N log N)",
    worstTime: "O(N log N)",
    spaceComplexity: "O(1)",
    stable: false,
    description: "Builds a binary max-heap and extracts the maximum element in-place.",
  },
  bubbleSort: {
    id: "bubbleSort",
    name: "Bubble Sort",
    bestTime: "O(N)",
    avgTime: "O(N²)",
    worstTime: "O(N²)",
    spaceComplexity: "O(1)",
    stable: true,
    description: "Simple comparison sort repeatedly swapping adjacent out-of-order elements.",
  },
  insertionSort: {
    id: "insertionSort",
    name: "Insertion Sort",
    bestTime: "O(N)",
    avgTime: "O(N²)",
    worstTime: "O(N²)",
    spaceComplexity: "O(1)",
    stable: true,
    description: "Builds sorted array one element at a time; very fast on nearly-sorted data.",
  },
  selectionSort: {
    id: "selectionSort",
    name: "Selection Sort",
    bestTime: "O(N²)",
    avgTime: "O(N²)",
    worstTime: "O(N²)",
    spaceComplexity: "O(1)",
    stable: false,
    description: "Repeatedly identifies minimum element from unsorted part and places it at beginning.",
  },
  shellSort: {
    id: "shellSort",
    name: "Shell Sort",
    bestTime: "O(N log N)",
    avgTime: "O(N^(4/3))",
    worstTime: "O(N²)",
    spaceComplexity: "O(1)",
    stable: false,
    description: "Generalized insertion sort comparing elements separated by decreasing gaps.",
  },
  radixSort: {
    id: "radixSort",
    name: "Radix Sort (LSD)",
    bestTime: "O(N · k)",
    avgTime: "O(N · k)",
    worstTime: "O(N · k)",
    spaceComplexity: "O(N + k)",
    stable: true,
    description: "Non-comparative integer sort grouping keys by individual digits from LSD to MSD.",
  },
};

export type PathfindingAlgorithmId =
  | "bfs"
  | "dijkstra"
  | "astar"
  | "greedy"
  | "dfs";

export interface PathfindingAlgorithmMeta {
  id: PathfindingAlgorithmId;
  name: string;
  timeComplexity: string;
  spaceComplexity: string;
  guaranteesShortestPath: boolean;
  heuristicUsed: string;
  description: string;
}

export const PATHFINDING_ALGORITHMS: Record<PathfindingAlgorithmId, PathfindingAlgorithmMeta> = {
  bfs: {
    id: "bfs",
    name: "Breadth-First Search (BFS)",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    guaranteesShortestPath: true,
    heuristicUsed: "None (Unweighted queue)",
    description: "Explores radially level-by-level. Guaranteed shortest path on unweighted grids.",
  },
  dijkstra: {
    id: "dijkstra",
    name: "Dijkstra's Algorithm",
    timeComplexity: "O(E + V log V)",
    spaceComplexity: "O(V)",
    guaranteesShortestPath: true,
    heuristicUsed: "Accumulated path cost g(n)",
    description: "Uniform-cost search exploring lowest cumulative distance first. Guaranteed optimal path.",
  },
  astar: {
    id: "astar",
    name: "A* Search",
    timeComplexity: "O(E)",
    spaceComplexity: "O(V)",
    guaranteesShortestPath: true,
    heuristicUsed: "f(n) = g(n) + h(n) [Manhattan]",
    description: "Heuristic-driven search balancing distance traveled and remaining estimated distance.",
  },
  greedy: {
    id: "greedy",
    name: "Greedy Best-First Search",
    timeComplexity: "O(V log V)",
    spaceComplexity: "O(V)",
    guaranteesShortestPath: false,
    heuristicUsed: "h(n) [Manhattan only]",
    description: "Always expands node estimated closest to target. Extremely fast, but not always optimal.",
  },
  dfs: {
    id: "dfs",
    name: "Depth-First Search (DFS)",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    guaranteesShortestPath: false,
    heuristicUsed: "None (LIFO stack)",
    description: "Dives deep along branches before backtracking. Does not guarantee shortest path.",
  },
};

export interface RaceMetrics {
  comparisons: number;
  operations: number; // swaps/writes for sorting; nodes visited for pathfinding
  auxMemory: string;
  executionTimeMs: number;
  status: "idle" | "running" | "paused" | "finished";
  rank?: 1 | 2;
  extraMetricLabel?: string;
  extraMetricValue?: string | number;
}
