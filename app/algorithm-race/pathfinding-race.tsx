"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
  Layers,
  Clock,
  Sparkles,
  MapPin,
  Flag,
} from "lucide-react";
import {
  PATHFINDING_ALGORITHMS,
  PathfindingAlgorithmId,
  RaceMetrics,
} from "./types";
import {
  createPathfindingGenerator,
  PathStep,
  GridCoord,
} from "./pathfinding-engine";
import { playAlgorithmTone } from "./audio";
import { useAccent } from "@/lib/accent-theme";
import { fluidSpring, snappyFluidSpring } from "@/lib/fluid-physics";

const ROWS = 15;
const COLS = 25;
const START_NODE: GridCoord = { r: 7, c: 2 };
const TARGET_NODE: GridCoord = { r: 7, c: 22 };

function key(r: number, c: number) {
  return `${r},${c}`;
}

export default function PathfindingRace() {
  const { accentInfo, nextAccent } = useAccent();
  const [algoA, setAlgoA] = useState<PathfindingAlgorithmId>("bfs");
  const [algoB, setAlgoB] = useState<PathfindingAlgorithmId>("astar");

  // Synchronized Wall state
  const [walls, setWalls] = useState<Set<string>>(new Set());

  // State for Algo A
  const [visitedA, setVisitedA] = useState<Set<string>>(new Set());
  const [pathA, setPathA] = useState<[number, number][]>([]);
  const [metricsA, setMetricsA] = useState<RaceMetrics>({
    comparisons: 0,
    operations: 0, // nodes visited
    auxMemory: PATHFINDING_ALGORITHMS[algoA].spaceComplexity,
    executionTimeMs: 0,
    status: "idle",
  });

  // State for Algo B
  const [visitedB, setVisitedB] = useState<Set<string>>(new Set());
  const [pathB, setPathB] = useState<[number, number][]>([]);
  const [metricsB, setMetricsB] = useState<RaceMetrics>({
    comparisons: 0,
    operations: 0, // nodes visited
    auxMemory: PATHFINDING_ALGORITHMS[algoB].spaceComplexity,
    executionTimeMs: 0,
    status: "idle",
  });

  // Controls
  const [isRacing, setIsRacing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speedMs, setSpeedMs] = useState<number>(20);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Winner
  const [winner, setWinner] = useState<"A" | "B" | "Tie" | "None" | null>(null);

  // Generator references
  const genARef = useRef<Generator<PathStep, void, unknown> | null>(null);
  const genBRef = useRef<Generator<PathStep, void, unknown> | null>(null);
  const startTimeRef = useRef<number>(0);
  const finishTimeARef = useRef<number | null>(null);
  const finishTimeBRef = useRef<number | null>(null);

  const loopIdRef = useRef<number | null>(null);
  const isRacingRef = useRef(false);
  const isPausedRef = useRef(false);
  const speedRef = useRef(speedMs);
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    isRacingRef.current = isRacing;
  }, [isRacing]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    speedRef.current = speedMs;
  }, [speedMs]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  // Load sound setting safely after initial mount to prevent SSR hydration mismatch
  useEffect(() => {
    try {
      const saved = localStorage.getItem("algolens-race-sound");
      if (saved !== null) {
        setSoundEnabled(saved === "true");
      }
    } catch {
      // Safe fallback
    }
  }, []);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("algolens-race-sound", String(next));
      } catch {
        // Safe fallback
      }
      return next;
    });
  };

  const resetPathState = useCallback(() => {
    setVisitedA(new Set());
    setVisitedB(new Set());
    setPathA([]);
    setPathB([]);
    setWinner(null);
    finishTimeARef.current = null;
    finishTimeBRef.current = null;

    setMetricsA({
      comparisons: 0,
      operations: 0,
      auxMemory: PATHFINDING_ALGORITHMS[algoA].spaceComplexity,
      executionTimeMs: 0,
      status: "idle",
    });
    setMetricsB({
      comparisons: 0,
      operations: 0,
      auxMemory: PATHFINDING_ALGORITHMS[algoB].spaceComplexity,
      executionTimeMs: 0,
      status: "idle",
    });

    genARef.current = null;
    genBRef.current = null;
    setIsRacing(false);
    setIsPaused(false);
    if (loopIdRef.current) {
      window.clearTimeout(loopIdRef.current);
      loopIdRef.current = null;
    }
  }, [algoA, algoB]);

  // Maze Generator Presets
  const applyPreset = useCallback(
    (preset: "empty" | "random" | "divider" | "spiral") => {
      const newWalls = new Set<string>();

      if (preset === "random") {
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (
              (r === START_NODE.r && c === START_NODE.c) ||
              (r === TARGET_NODE.r && c === TARGET_NODE.c)
            ) {
              continue;
            }
            if (Math.random() < 0.28) {
              newWalls.add(key(r, c));
            }
          }
        }
      } else if (preset === "divider") {
        const midCol = 12;
        for (let r = 0; r < ROWS; r++) {
          // Leave two gap gates
          if (r !== 3 && r !== 11) {
            newWalls.add(key(r, midCol));
          }
        }
      } else if (preset === "spiral") {
        // Outer loop
        for (let c = 5; c < COLS - 3; c++) newWalls.add(key(2, c));
        for (let r = 2; r < ROWS - 3; r++) newWalls.add(key(r, COLS - 4));
        for (let c = 7; c < COLS - 3; c++) newWalls.add(key(ROWS - 3, c));
        for (let r = 5; r < ROWS - 3; r++) newWalls.add(key(r, 6));
      }

      setWalls(newWalls);
      resetPathState();
    },
    [resetPathState]
  );

  useEffect(() => {
    applyPreset("divider");
  }, [applyPreset]);

  // Step Algo A
  const stepAlgoA = useCallback(() => {
    if (!genARef.current) return false;
    const res = genARef.current.next();
    if (res.done) {
      if (!finishTimeARef.current) {
        finishTimeARef.current = performance.now();
      }
      setMetricsA((p) => ({
        ...p,
        status: "finished",
        executionTimeMs: Math.round(finishTimeARef.current! - startTimeRef.current),
      }));
      return false;
    }

    const step = res.value;
    if (step.type === "visit") {
      setVisitedA((prev) => new Set(prev).add(key(step.row, step.col)));
      setMetricsA((p) => ({
        ...p,
        operations: p.operations + 1,
        comparisons: p.comparisons + 4,
      }));
      if (soundRef.current) {
        playAlgorithmTone(step.row * 10 + step.col, 0, ROWS * 10 + COLS);
      }
    } else if (step.type === "path") {
      setPathA(step.coords);
      setMetricsA((p) => ({
        ...p,
        extraMetricLabel: "Path Length",
        extraMetricValue: step.coords.length,
      }));
    } else if (step.type === "memory") {
      setMetricsA((p) => ({ ...p, auxMemory: step.description }));
    }
    return true;
  }, []);

  // Step Algo B
  const stepAlgoB = useCallback(() => {
    if (!genBRef.current) return false;
    const res = genBRef.current.next();
    if (res.done) {
      if (!finishTimeBRef.current) {
        finishTimeBRef.current = performance.now();
      }
      setMetricsB((p) => ({
        ...p,
        status: "finished",
        executionTimeMs: Math.round(finishTimeBRef.current! - startTimeRef.current),
      }));
      return false;
    }

    const step = res.value;
    if (step.type === "visit") {
      setVisitedB((prev) => new Set(prev).add(key(step.row, step.col)));
      setMetricsB((p) => ({
        ...p,
        operations: p.operations + 1,
        comparisons: p.comparisons + 4,
      }));
      if (soundRef.current) {
        playAlgorithmTone(step.row * 10 + step.col, 0, ROWS * 10 + COLS);
      }
    } else if (step.type === "path") {
      setPathB(step.coords);
      setMetricsB((p) => ({
        ...p,
        extraMetricLabel: "Path Length",
        extraMetricValue: step.coords.length,
      }));
    } else if (step.type === "memory") {
      setMetricsB((p) => ({ ...p, auxMemory: step.description }));
    }
    return true;
  }, []);

  // Synchronous lock-step loop
  const runRaceLoop = useCallback(() => {
    if (!isRacingRef.current || isPausedRef.current) return;

    const moreA = stepAlgoA();
    const moreB = stepAlgoB();

    const now = performance.now();
    if (moreA) {
      setMetricsA((p) => ({
        ...p,
        executionTimeMs: Math.round(now - startTimeRef.current),
      }));
    }
    if (moreB) {
      setMetricsB((p) => ({
        ...p,
        executionTimeMs: Math.round(now - startTimeRef.current),
      }));
    }

    if (!moreA && moreB && !finishTimeBRef.current) {
      setWinner((curr) => curr || "A");
      setMetricsA((p) => ({ ...p, rank: 1 }));
      setMetricsB((p) => ({ ...p, rank: 2 }));
    } else if (!moreB && moreA && !finishTimeARef.current) {
      setWinner((curr) => curr || "B");
      setMetricsB((p) => ({ ...p, rank: 1 }));
      setMetricsA((p) => ({ ...p, rank: 2 }));
    } else if (!moreA && !moreB) {
      setWinner((curr) => {
        if (curr) return curr;
        const timeA = finishTimeARef.current || 0;
        const timeB = finishTimeBRef.current || 0;
        if (timeA < timeB) return "A";
        if (timeB < timeA) return "B";
        return "Tie";
      });
      setIsRacing(false);
      return;
    }

    loopIdRef.current = window.setTimeout(runRaceLoop, speedRef.current);
  }, [stepAlgoA, stepAlgoB]);

  const startRace = () => {
    if (isPaused) {
      setIsPaused(false);
      setIsRacing(true);
      return;
    }

    setVisitedA(new Set());
    setVisitedB(new Set());
    setPathA([]);
    setPathB([]);

    genARef.current = createPathfindingGenerator(
      algoA,
      ROWS,
      COLS,
      START_NODE,
      TARGET_NODE,
      walls
    );
    genBRef.current = createPathfindingGenerator(
      algoB,
      ROWS,
      COLS,
      START_NODE,
      TARGET_NODE,
      walls
    );

    startTimeRef.current = performance.now();
    finishTimeARef.current = null;
    finishTimeBRef.current = null;
    setWinner(null);

    setMetricsA((p) => ({ ...p, status: "running", rank: undefined }));
    setMetricsB((p) => ({ ...p, status: "running", rank: undefined }));

    setIsRacing(true);
    setIsPaused(false);
  };

  const pauseRace = () => {
    setIsPaused(true);
    if (loopIdRef.current) {
      window.clearTimeout(loopIdRef.current);
      loopIdRef.current = null;
    }
  };

  const stepForward = () => {
    if (!isRacing && metricsA.status === "idle") {
      startRace();
      pauseRace();
      return;
    }
    stepAlgoA();
    stepAlgoB();
  };

  useEffect(() => {
    if (isRacing && !isPaused) {
      loopIdRef.current = window.setTimeout(runRaceLoop, speedRef.current);
    }
    return () => {
      if (loopIdRef.current) {
        window.clearTimeout(loopIdRef.current);
        loopIdRef.current = null;
      }
    };
  }, [isRacing, isPaused, runRaceLoop]);

  // Wall drawing toggles
  const handleCellClick = (r: number, c: number) => {
    if (isRacing) return;
    if (
      (r === START_NODE.r && c === START_NODE.c) ||
      (r === TARGET_NODE.r && c === TARGET_NODE.c)
    )
      return;

    const k = key(r, c);
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
    resetPathState();
  };

  // Render Grid helper
  const renderGrid = (
    visited: Set<string>,
    path: [number, number][],
    accentHex: string
  ) => {
    const pathSet = new Set(path.map(([r, c]) => key(r, c)));

    return (
      <div className="w-full overflow-x-auto pb-1">
        <div className="flex flex-col gap-1 min-w-[320px] w-full select-none">
          {Array.from({ length: ROWS }, (_, r) => (
            <div key={r} className="flex gap-1 justify-center w-full">
              {Array.from({ length: COLS }, (_, c) => {
                const k = key(r, c);
                const isStart = r === START_NODE.r && c === START_NODE.c;
                const isTarget = r === TARGET_NODE.r && c === TARGET_NODE.c;
                const isWall = walls.has(k);
                const isVisited = visited.has(k);
                const isPath = pathSet.has(k);

                let cellStyle = "neu-flat-sm bg-[var(--neu-bg)] border-transparent opacity-80";
                let dynamicStyle: React.CSSProperties | undefined = undefined;

                if (isStart) {
                  cellStyle = "bg-emerald-500 shadow-md shadow-emerald-500/50 scale-110 z-10 text-white font-bold";
                } else if (isTarget) {
                  cellStyle = "bg-rose-500 shadow-md shadow-rose-500/50 scale-110 z-10 text-white font-bold";
                } else if (isPath) {
                  cellStyle = "bg-amber-400 shadow-md shadow-amber-400/80 scale-110 z-10";
                } else if (isWall) {
                  cellStyle = "neu-inset bg-neutral-600/60 dark:bg-neutral-800/80 border-neutral-600/30";
                } else if (isVisited) {
                  cellStyle = "shadow-sm scale-95 border-transparent text-white";
                  dynamicStyle = {
                    backgroundColor: `${accentHex}d0`,
                    boxShadow: `0 2px 8px ${accentHex}40`,
                  };
                }

                return (
                  <motion.div
                    key={c}
                    onClick={() => handleCellClick(r, c)}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    transition={snappyFluidSpring}
                    style={dynamicStyle}
                    className={`flex-1 aspect-square rounded-[4px] transition-colors duration-150 flex items-center justify-center cursor-pointer ${cellStyle}`}
                  >
                    {isStart && <Flag className="w-2.5 h-2.5 text-white" />}
                    {isTarget && <MapPin className="w-2.5 h-2.5 text-white" />}
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col space-y-6">
      {/* Control Console */}
      <div className="neu-card p-4 sm:p-6 backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Algorithm Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {/* Algorithm A Selection */}
            <div className="neu-inset p-3.5 rounded-2xl">
              <label
                className="text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 mb-1.5"
                style={{ color: accentInfo.hex }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block animate-pulse"
                  style={{ backgroundColor: accentInfo.hex }}
                />
                Algorithm A ({accentInfo.name} Pathfinder)
              </label>
              <select
                id="path-algo-a-select"
                disabled={isRacing}
                value={algoA}
                onChange={(e) => {
                  setAlgoA(e.target.value as PathfindingAlgorithmId);
                  resetPathState();
                }}
                className="w-full neu-flat text-foreground rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 disabled:opacity-60 cursor-pointer"
              >
                {Object.values(PATHFINDING_ALGORITHMS).map((alg) => (
                  <option key={alg.id} value={alg.id}>
                    {alg.name} — {alg.timeComplexity}
                  </option>
                ))}
              </select>
            </div>

            {/* Algorithm B Selection */}
            <div className="neu-inset p-3.5 rounded-2xl">
              <label
                className="text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 mb-1.5"
                style={{ color: nextAccent.info.hex }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block animate-pulse"
                  style={{ backgroundColor: nextAccent.info.hex }}
                />
                Algorithm B ({nextAccent.info.name} Pathfinder)
              </label>
              <select
                id="path-algo-b-select"
                disabled={isRacing}
                value={algoB}
                onChange={(e) => {
                  setAlgoB(e.target.value as PathfindingAlgorithmId);
                  resetPathState();
                }}
                className="w-full neu-flat text-foreground rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 disabled:opacity-60 cursor-pointer"
              >
                {Object.values(PATHFINDING_ALGORITHMS).map((alg) => (
                  <option key={alg.id} value={alg.id}>
                    {alg.name} — {alg.timeComplexity}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {!isRacing || isPaused ? (
              <motion.button
                id="start-path-race-btn"
                onClick={startRace}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                transition={snappyFluidSpring}
                className="neu-button-accent flex items-center gap-2 font-bold py-2.5 px-5 rounded-xl cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {isPaused ? "Resume Race" : "Start Race 🏁"}
              </motion.button>
            ) : (
              <motion.button
                id="pause-path-race-btn"
                onClick={pauseRace}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                transition={snappyFluidSpring}
                className="neu-button flex items-center gap-2 text-amber-500 dark:text-amber-400 font-bold py-2.5 px-5 rounded-xl cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                Pause
              </motion.button>
            )}

            <motion.button
              id="step-path-race-btn"
              disabled={isRacing && !isPaused}
              onClick={stepForward}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              transition={snappyFluidSpring}
              title="Step forward 1 tick"
              className="neu-button flex items-center gap-1.5 py-2.5 px-3.5 rounded-xl disabled:opacity-40 cursor-pointer"
            >
              <StepForward className="w-4 h-4" />
              Step
            </motion.button>

            <motion.button
              id="reset-path-race-btn"
              onClick={resetPathState}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              transition={snappyFluidSpring}
              title="Reset Search"
              className="neu-button flex items-center gap-1.5 py-2.5 px-3.5 rounded-xl cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </motion.button>

            <motion.button
              id="path-sound-toggle-btn"
              onClick={handleToggleSound}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              transition={snappyFluidSpring}
              title={soundEnabled ? "Mute audio tones" : "Enable sonification tones"}
              className={`neu-button flex items-center gap-1.5 py-2.5 px-3.5 rounded-xl cursor-pointer ${
                soundEnabled
                  ? "text-emerald-500 dark:text-emerald-400"
                  : "text-muted-foreground"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Maze Presets & Speed Slider */}
        <div className="mt-5 pt-5 border-t border-black/5 dark:border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm">
          {/* Maze Presets */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground font-medium">Maze Preset:</span>
            {(["empty", "random", "divider", "spiral"] as const).map((preset) => (
              <motion.button
                key={preset}
                disabled={isRacing}
                onClick={() => applyPreset(preset)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={snappyFluidSpring}
                className="neu-button px-3 py-1 rounded-xl text-xs font-semibold capitalize cursor-pointer disabled:opacity-40"
              >
                {preset}
              </motion.button>
            ))}
            <span className="text-xs text-muted-foreground/70 ml-2">
              (Click any cell to toggle wall)
            </span>
          </div>

          {/* Speed Slider */}
          <div className="flex items-center gap-3">
            <label className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1.5 font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Delay: <span className="text-foreground font-bold">{speedMs}ms</span>
            </label>
            <input
              id="path-speed-slider"
              type="range"
              min="5"
              max="150"
              step="5"
              value={speedMs}
              onChange={(e) => setSpeedMs(parseInt(e.target.value, 10))}
              className="w-36 accent-[var(--accent-primary)] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Live Side-by-Side Performance HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* HUD - Side A */}
        <div
          className="neu-card p-5 sm:p-6 rounded-2xl transition-all duration-300 relative"
          style={
            winner === "A"
              ? {
                  border: `2px solid ${accentInfo.hex}`,
                  boxShadow: `0 10px 25px ${accentInfo.hex}33`,
                }
              : undefined
          }
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-full shadow-sm"
                style={{
                  backgroundColor: accentInfo.hex,
                  boxShadow: `0 0 10px ${accentInfo.hex}80`,
                }}
              />
              <h3 className="text-xl font-bold text-foreground">
                {PATHFINDING_ALGORITHMS[algoA].name}
              </h3>
            </div>
            {winner === "A" ? (
              <span
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg animate-bounce"
                style={{
                  backgroundColor: accentInfo.hex,
                  color: accentInfo.hex === "#FFFFFF" ? "#12141A" : "#FFFFFF",
                  boxShadow: `0 4px 14px ${accentInfo.hex}60`,
                }}
              >
                <Trophy
                  className="w-3.5 h-3.5"
                  style={{ fill: accentInfo.hex === "#FFFFFF" ? "#12141A" : "#FFFFFF" }}
                />{" "}
                Winner 🏆
              </span>
            ) : metricsA.status === "finished" ? (
              <span className="text-xs font-bold text-muted-foreground neu-inset px-2.5 py-1 rounded-full">
                Reached Goal 🎯
              </span>
            ) : metricsA.status === "running" ? (
              <span
                className="text-xs font-bold neu-inset px-2.5 py-1 rounded-full animate-pulse"
                style={{ color: accentInfo.hex }}
              >
                Searching...
              </span>
            ) : (
              <span className="text-xs font-semibold text-muted-foreground neu-inset px-2.5 py-1 rounded-full">
                Ready
              </span>
            )}
          </div>

          {/* Complexity Badges */}
          <div className="flex flex-wrap gap-2 text-xs mb-4">
            <span className="neu-flat-sm text-muted-foreground px-2.5 py-1 rounded-lg">
              Time: <strong className="text-foreground">{PATHFINDING_ALGORITHMS[algoA].timeComplexity}</strong>
            </span>
            <span className="neu-flat-sm text-muted-foreground px-2.5 py-1 rounded-lg">
              Space: <strong className="text-foreground">{PATHFINDING_ALGORITHMS[algoA].spaceComplexity}</strong>
            </span>
            <span className="neu-flat-sm text-muted-foreground px-2.5 py-1 rounded-lg">
              Optimal:{" "}
              <strong className="text-foreground">
                {PATHFINDING_ALGORITHMS[algoA].guaranteesShortestPath ? "Yes" : "No"}
              </strong>
            </span>
          </div>

          {/* Live Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="neu-inset p-2.5 rounded-xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 font-medium">
                Visited
              </span>
              <span className="text-lg font-black" style={{ color: accentInfo.hex }}>
                {metricsA.operations}
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 font-medium">
                Path
              </span>
              <span className="text-lg font-black text-foreground">
                {pathA.length > 0 ? `${pathA.length}` : "—"}
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 flex items-center justify-center gap-1 font-medium">
                <Clock className="w-2.5 h-2.5" /> Time
              </span>
              <span className="text-lg font-black text-amber-500">
                {metricsA.executionTimeMs}ms
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 flex items-center justify-center gap-1 font-medium">
                <Layers className="w-2.5 h-2.5" /> Space
              </span>
              <span className="text-xs font-bold text-emerald-500 truncate block mt-1">
                {metricsA.auxMemory}
              </span>
            </div>
          </div>
        </div>

        {/* HUD - Side B */}
        <div
          className="neu-card p-5 sm:p-6 rounded-2xl transition-all duration-300 relative"
          style={
            winner === "B"
              ? {
                  border: `2px solid ${nextAccent.info.hex}`,
                  boxShadow: `0 10px 25px ${nextAccent.info.hex}33`,
                }
              : undefined
          }
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-full shadow-sm"
                style={{
                  backgroundColor: nextAccent.info.hex,
                  boxShadow: `0 0 10px ${nextAccent.info.hex}80`,
                }}
              />
              <h3 className="text-xl font-bold text-foreground">
                {PATHFINDING_ALGORITHMS[algoB].name}
              </h3>
            </div>
            {winner === "B" ? (
              <span
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg animate-bounce"
                style={{
                  backgroundColor: nextAccent.info.hex,
                  color: nextAccent.info.hex === "#FFFFFF" ? "#12141A" : "#FFFFFF",
                  boxShadow: `0 4px 14px ${nextAccent.info.hex}60`,
                }}
              >
                <Trophy
                  className="w-3.5 h-3.5"
                  style={{ fill: nextAccent.info.hex === "#FFFFFF" ? "#12141A" : "#FFFFFF" }}
                />{" "}
                Winner 🏆
              </span>
            ) : metricsB.status === "finished" ? (
              <span className="text-xs font-bold text-muted-foreground neu-inset px-2.5 py-1 rounded-full">
                Reached Goal 🎯
              </span>
            ) : metricsB.status === "running" ? (
              <span
                className="text-xs font-bold neu-inset px-2.5 py-1 rounded-full animate-pulse"
                style={{ color: nextAccent.info.hex }}
              >
                Searching...
              </span>
            ) : (
              <span className="text-xs font-semibold text-muted-foreground neu-inset px-2.5 py-1 rounded-full">
                Ready
              </span>
            )}
          </div>

          {/* Complexity Badges */}
          <div className="flex flex-wrap gap-2 text-xs mb-4">
            <span className="neu-flat-sm text-muted-foreground px-2.5 py-1 rounded-lg">
              Time: <strong className="text-foreground">{PATHFINDING_ALGORITHMS[algoB].timeComplexity}</strong>
            </span>
            <span className="neu-flat-sm text-muted-foreground px-2.5 py-1 rounded-lg">
              Space: <strong className="text-foreground">{PATHFINDING_ALGORITHMS[algoB].spaceComplexity}</strong>
            </span>
            <span className="neu-flat-sm text-muted-foreground px-2.5 py-1 rounded-lg">
              Optimal:{" "}
              <strong className="text-foreground">
                {PATHFINDING_ALGORITHMS[algoB].guaranteesShortestPath ? "Yes" : "No"}
              </strong>
            </span>
          </div>

          {/* Live Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="neu-inset p-2.5 rounded-xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 font-medium">
                Visited
              </span>
              <span className="text-lg font-black" style={{ color: nextAccent.info.hex }}>
                {metricsB.operations}
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 font-medium">
                Path
              </span>
              <span className="text-lg font-black text-foreground">
                {pathB.length > 0 ? `${pathB.length}` : "—"}
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 flex items-center justify-center gap-1 font-medium">
                <Clock className="w-2.5 h-2.5" /> Time
              </span>
              <span className="text-lg font-black text-amber-500">
                {metricsB.executionTimeMs}ms
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 flex items-center justify-center gap-1 font-medium">
                <Layers className="w-2.5 h-2.5" /> Space
              </span>
              <span className="text-xs font-bold text-emerald-500 truncate block mt-1">
                {metricsB.auxMemory}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Visualizer Split Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Canvas A */}
        <div className="neu-inset rounded-2xl p-3 sm:p-5 flex flex-col justify-between overflow-x-auto">
          <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span className="font-bold flex items-center gap-1.5" style={{ color: accentInfo.hex }}>
              <span
                className="w-2.5 h-2.5 rounded-full inline-block shadow-sm"
                style={{ backgroundColor: accentInfo.hex }}
              />
              Racer A: {PATHFINDING_ALGORITHMS[algoA].name}
            </span>
            <span>Heuristic: {PATHFINDING_ALGORITHMS[algoA].heuristicUsed}</span>
          </div>
          {renderGrid(visitedA, pathA, accentInfo.hex)}
        </div>

        {/* Canvas B */}
        <div className="neu-inset rounded-2xl p-3 sm:p-5 flex flex-col justify-between overflow-x-auto">
          <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span className="font-bold flex items-center gap-1.5" style={{ color: nextAccent.info.hex }}>
              <span
                className="w-2.5 h-2.5 rounded-full inline-block shadow-sm"
                style={{ backgroundColor: nextAccent.info.hex }}
              />
              Racer B: {PATHFINDING_ALGORITHMS[algoB].name}
            </span>
            <span>Heuristic: {PATHFINDING_ALGORITHMS[algoB].heuristicUsed}</span>
          </div>
          {renderGrid(visitedB, pathB, nextAccent.info.hex)}
        </div>
      </div>

      {/* Analytical Breakdown / Winner Announcement */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={fluidSpring}
            className="neu-card border border-[var(--accent-primary)]/40 rounded-2xl p-6 relative overflow-hidden"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="text-xs uppercase tracking-wider text-[var(--accent-primary)] font-bold flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" /> Search Complete
                </span>
                <h4 className="text-2xl sm:text-3xl font-black text-foreground">
                  {winner === "A"
                    ? `${PATHFINDING_ALGORITHMS[algoA].name} reached the target first! 🏆`
                    : winner === "B"
                    ? `${PATHFINDING_ALGORITHMS[algoB].name} reached the target first! 🏆`
                    : "Simultaneous target discovery!"}
                </h4>
                <p className="text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed">
                  {winner === "A"
                    ? `${PATHFINDING_ALGORITHMS[algoA].name} explored ${metricsA.operations} nodes to find a path of length ${pathA.length}, compared to ${PATHFINDING_ALGORITHMS[algoB].name} exploring ${metricsB.operations} nodes.`
                    : `${PATHFINDING_ALGORITHMS[algoB].name} explored ${metricsB.operations} nodes to find a path of length ${pathB.length}, compared to ${PATHFINDING_ALGORITHMS[algoA].name} exploring ${metricsA.operations} nodes.`}
                </p>
              </div>

              <div className="flex items-center gap-3 neu-inset rounded-2xl p-4">
                <div className="text-right">
                  <span className="text-[11px] text-muted-foreground block font-medium">
                    Nodes Saved
                  </span>
                  <span className="text-xl font-black text-emerald-500">
                    {Math.abs(metricsA.operations - metricsB.operations)}
                  </span>
                </div>
                <div className="h-8 w-px bg-black/10 dark:bg-white/10" />
                <div>
                  <span className="text-[11px] text-muted-foreground block font-medium">
                    Time Delta
                  </span>
                  <span className="text-xl font-black text-amber-500">
                    {Math.abs(metricsA.executionTimeMs - metricsB.executionTimeMs)}ms
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
