import { PathfindingAlgorithmId } from "./types";

export interface GridCoord {
  r: number;
  c: number;
}

export type PathStep =
  | { type: "visit"; row: number; col: number }
  | { type: "path"; coords: [number, number][] }
  | { type: "memory"; bytes: number; description: string }
  | { type: "complete"; found: boolean; pathLength: number };

function key(r: number, c: number): string {
  return `${r},${c}`;
}

const DIRS = [
  [-1, 0], // Up
  [0, 1],  // Right
  [1, 0],  // Down
  [0, -1], // Left
];

function manhattan(a: GridCoord, b: GridCoord): number {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

// 1. BFS Generator
export function* bfsGen(
  rows: number,
  cols: number,
  start: GridCoord,
  target: GridCoord,
  walls: Set<string>
): Generator<PathStep, void, unknown> {
  const queue: GridCoord[] = [start];
  const visited = new Set<string>([key(start.r, start.c)]);
  const parent = new Map<string, GridCoord>();

  yield { type: "memory", bytes: 64, description: "Queue & Visited map" };

  while (queue.length > 0) {
    const current = queue.shift()!;
    yield { type: "visit", row: current.r, col: current.c };

    yield {
      type: "memory",
      bytes: (queue.length + visited.size) * 16,
      description: `Active Queue size: ${queue.length}`,
    };

    if (current.r === target.r && current.c === target.c) {
      // Reconstruct path
      const path: [number, number][] = [];
      let curr: GridCoord | undefined = target;
      while (curr) {
        path.unshift([curr.r, curr.c]);
        curr = parent.get(key(curr.r, curr.c));
      }
      yield { type: "path", coords: path };
      yield { type: "complete", found: true, pathLength: path.length };
      return;
    }

    for (const [dr, dc] of DIRS) {
      const nr = current.r + dr;
      const nc = current.c + dc;
      const k = key(nr, nc);

      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        !walls.has(k) &&
        !visited.has(k)
      ) {
        visited.add(k);
        parent.set(k, current);
        queue.push({ r: nr, c: nc });
      }
    }
  }

  yield { type: "complete", found: false, pathLength: 0 };
}

// 2. Dijkstra Generator
export function* dijkstraGen(
  rows: number,
  cols: number,
  start: GridCoord,
  target: GridCoord,
  walls: Set<string>
): Generator<PathStep, void, unknown> {
  interface NodeWithDist {
    r: number;
    c: number;
    dist: number;
  }

  const pq: NodeWithDist[] = [{ r: start.r, c: start.c, dist: 0 }];
  const distances = new Map<string, number>();
  const visited = new Set<string>();
  const parent = new Map<string, GridCoord>();

  distances.set(key(start.r, start.c), 0);

  yield { type: "memory", bytes: 64, description: "Priority Queue & Cost table" };

  while (pq.length > 0) {
    // Extract min distance
    pq.sort((a, b) => a.dist - b.dist);
    const current = pq.shift()!;
    const kCurrent = key(current.r, current.c);

    if (visited.has(kCurrent)) continue;
    visited.add(kCurrent);

    yield { type: "visit", row: current.r, col: current.c };

    yield {
      type: "memory",
      bytes: (pq.length + distances.size) * 24,
      description: `Priority Queue: ${pq.length} nodes`,
    };

    if (current.r === target.r && current.c === target.c) {
      const path: [number, number][] = [];
      let curr: GridCoord | undefined = target;
      while (curr) {
        path.unshift([curr.r, curr.c]);
        curr = parent.get(key(curr.r, curr.c));
      }
      yield { type: "path", coords: path };
      yield { type: "complete", found: true, pathLength: path.length };
      return;
    }

    for (const [dr, dc] of DIRS) {
      const nr = current.r + dr;
      const nc = current.c + dc;
      const k = key(nr, nc);

      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !walls.has(k)) {
        const alt = current.dist + 1;
        const currentDist = distances.get(k) ?? Infinity;

        if (alt < currentDist) {
          distances.set(k, alt);
          parent.set(k, { r: current.r, c: current.c });
          pq.push({ r: nr, c: nc, dist: alt });
        }
      }
    }
  }

  yield { type: "complete", found: false, pathLength: 0 };
}

// 3. A* Search Generator
export function* astarGen(
  rows: number,
  cols: number,
  start: GridCoord,
  target: GridCoord,
  walls: Set<string>
): Generator<PathStep, void, unknown> {
  interface NodeAStar {
    r: number;
    c: number;
    g: number;
    f: number;
  }

  const openList: NodeAStar[] = [
    { r: start.r, c: start.c, g: 0, f: manhattan(start, target) },
  ];
  const gScores = new Map<string, number>([[key(start.r, start.c), 0]]);
  const closedSet = new Set<string>();
  const parent = new Map<string, GridCoord>();

  yield { type: "memory", bytes: 64, description: "A* Open List & Heuristic table" };

  while (openList.length > 0) {
    // Pick lowest f-score
    openList.sort((a, b) => a.f - b.f);
    const current = openList.shift()!;
    const kCurrent = key(current.r, current.c);

    if (closedSet.has(kCurrent)) continue;
    closedSet.add(kCurrent);

    yield { type: "visit", row: current.r, col: current.c };

    yield {
      type: "memory",
      bytes: (openList.length + closedSet.size) * 32,
      description: `Open List (f=g+h): ${openList.length}`,
    };

    if (current.r === target.r && current.c === target.c) {
      const path: [number, number][] = [];
      let curr: GridCoord | undefined = target;
      while (curr) {
        path.unshift([curr.r, curr.c]);
        curr = parent.get(key(curr.r, curr.c));
      }
      yield { type: "path", coords: path };
      yield { type: "complete", found: true, pathLength: path.length };
      return;
    }

    for (const [dr, dc] of DIRS) {
      const nr = current.r + dr;
      const nc = current.c + dc;
      const k = key(nr, nc);

      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        !walls.has(k) &&
        !closedSet.has(k)
      ) {
        const tentativeG = current.g + 1;
        const currentG = gScores.get(k) ?? Infinity;

        if (tentativeG < currentG) {
          gScores.set(k, tentativeG);
          parent.set(k, { r: current.r, c: current.c });
          const f = tentativeG + manhattan({ r: nr, c: nc }, target);
          openList.push({ r: nr, c: nc, g: tentativeG, f });
        }
      }
    }
  }

  yield { type: "complete", found: false, pathLength: 0 };
}

// 4. Greedy Best-First Search Generator
export function* greedyGen(
  rows: number,
  cols: number,
  start: GridCoord,
  target: GridCoord,
  walls: Set<string>
): Generator<PathStep, void, unknown> {
  interface NodeGreedy {
    r: number;
    c: number;
    h: number;
  }

  const pq: NodeGreedy[] = [{ r: start.r, c: start.c, h: manhattan(start, target) }];
  const visited = new Set<string>([key(start.r, start.c)]);
  const parent = new Map<string, GridCoord>();

  yield { type: "memory", bytes: 64, description: "Greedy Priority Queue" };

  while (pq.length > 0) {
    // Pick lowest h
    pq.sort((a, b) => a.h - b.h);
    const current = pq.shift()!;

    yield { type: "visit", row: current.r, col: current.c };

    if (current.r === target.r && current.c === target.c) {
      const path: [number, number][] = [];
      let curr: GridCoord | undefined = target;
      while (curr) {
        path.unshift([curr.r, curr.c]);
        curr = parent.get(key(curr.r, curr.c));
      }
      yield { type: "path", coords: path };
      yield { type: "complete", found: true, pathLength: path.length };
      return;
    }

    for (const [dr, dc] of DIRS) {
      const nr = current.r + dr;
      const nc = current.c + dc;
      const k = key(nr, nc);

      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        !walls.has(k) &&
        !visited.has(k)
      ) {
        visited.add(k);
        parent.set(k, { r: current.r, c: current.c });
        pq.push({ r: nr, c: nc, h: manhattan({ r: nr, c: nc }, target) });
      }
    }
  }

  yield { type: "complete", found: false, pathLength: 0 };
}

// 5. DFS Generator
export function* dfsGen(
  rows: number,
  cols: number,
  start: GridCoord,
  target: GridCoord,
  walls: Set<string>
): Generator<PathStep, void, unknown> {
  const stack: GridCoord[] = [start];
  const visited = new Set<string>();
  const parent = new Map<string, GridCoord>();

  yield { type: "memory", bytes: 64, description: "LIFO Execution Stack" };

  while (stack.length > 0) {
    const current = stack.pop()!;
    const kCurrent = key(current.r, current.c);

    if (visited.has(kCurrent)) continue;
    visited.add(kCurrent);

    yield { type: "visit", row: current.r, col: current.c };

    yield {
      type: "memory",
      bytes: stack.length * 16,
      description: `Call stack depth: ${stack.length}`,
    };

    if (current.r === target.r && current.c === target.c) {
      const path: [number, number][] = [];
      let curr: GridCoord | undefined = target;
      while (curr) {
        path.unshift([curr.r, curr.c]);
        curr = parent.get(key(curr.r, curr.c));
      }
      yield { type: "path", coords: path };
      yield { type: "complete", found: true, pathLength: path.length };
      return;
    }

    for (const [dr, dc] of DIRS) {
      const nr = current.r + dr;
      const nc = current.c + dc;
      const k = key(nr, nc);

      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        !walls.has(k) &&
        !visited.has(k)
      ) {
        parent.set(k, current);
        stack.push({ r: nr, c: nc });
      }
    }
  }

  yield { type: "complete", found: false, pathLength: 0 };
}

export function createPathfindingGenerator(
  id: PathfindingAlgorithmId,
  rows: number,
  cols: number,
  start: GridCoord,
  target: GridCoord,
  walls: Set<string>
): Generator<PathStep, void, unknown> {
  switch (id) {
    case "bfs":
      return bfsGen(rows, cols, start, target, walls);
    case "dijkstra":
      return dijkstraGen(rows, cols, start, target, walls);
    case "astar":
      return astarGen(rows, cols, start, target, walls);
    case "greedy":
      return greedyGen(rows, cols, start, target, walls);
    case "dfs":
      return dfsGen(rows, cols, start, target, walls);
  }
}
