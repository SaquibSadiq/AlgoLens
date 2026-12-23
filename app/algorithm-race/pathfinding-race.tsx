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

const ROWS = 15;
const COLS = 25;
const START_NODE: GridCoord = { r: 7, c: 2 };
const TARGET_NODE: GridCoord = { r: 7, c: 22 };

function key(r: number, c: number) {
  return `${r},${c}`;
}

export default function PathfindingRace() {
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
    accentColor: "cyan" | "red"
  ) => {
    const pathSet = new Set(path.map(([r, c]) => key(r, c)));

    return (
      <div className="flex flex-col gap-1 w-full select-none">
        {Array.from({ length: ROWS }, (_, r) => (
          <div key={r} className="flex gap-1 justify-center w-full">
            {Array.from({ length: COLS }, (_, c) => {
              const k = key(r, c);
              const isStart = r === START_NODE.r && c === START_NODE.c;
              const isTarget = r === TARGET_NODE.r && c === TARGET_NODE.c;
              const isWall = walls.has(k);
              const isVisited = visited.has(k);
              const isPath = pathSet.has(k);

              let cellClass = "bg-[#1E1E1E] border-white/5";
              if (isStart) {
                cellClass = "bg-emerald-500 shadow-lg shadow-emerald-500/50 scale-105 z-10";
              } else if (isTarget) {
                cellClass = "bg-[#E62B1E] shadow-lg shadow-red-500/50 scale-105 z-10";
              } else if (isPath) {
                cellClass = "bg-amber-400 shadow-md shadow-amber-400/80 scale-110 z-10";
              } else if (isWall) {
                cellClass = "bg-neutral-800 border-neutral-700";
              } else if (isVisited) {
                cellClass =
                  accentColor === "cyan"
                    ? "bg-cyan-600/70 border-cyan-500/40"
                    : "bg-red-600/70 border-red-500/40";
              }

              return (
                <div
                  key={c}
                  onClick={() => handleCellClick(r, c)}
                  className={`flex-1 aspect-square rounded-[3px] border transition-all duration-75 flex items-center justify-center cursor-pointer hover:border-white/40 ${cellClass}`}
                >
                  {isStart && <Flag className="w-2.5 h-2.5 text-black" />}
                  {isTarget && <MapPin className="w-2.5 h-2.5 text-white" />}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col space-y-6">
      {/* Control Console */}
      <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Algorithm Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {/* Algorithm A Selection */}
            <div className="bg-[#121212] border border-cyan-500/30 rounded-xl p-3">
              <label className="text-xs uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1.5 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block animate-pulse" />
                Algorithm A (Cyan Pathfinder)
              </label>
              <select
                id="path-algo-a-select"
                disabled={isRacing}
                value={algoA}
                onChange={(e) => {
                  setAlgoA(e.target.value as PathfindingAlgorithmId);
                  resetPathState();
                }}
                className="w-full bg-[#1F1F1F] text-white border border-white/10 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:border-cyan-500 disabled:opacity-60 cursor-pointer"
              >
                {Object.values(PATHFINDING_ALGORITHMS).map((alg) => (
                  <option key={alg.id} value={alg.id}>
                    {alg.name} — {alg.timeComplexity}
                  </option>
                ))}
              </select>
            </div>

            {/* Algorithm B Selection */}
            <div className="bg-[#121212] border border-red-500/30 rounded-xl p-3">
              <label className="text-xs uppercase tracking-wider text-red-400 font-semibold flex items-center gap-1.5 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block animate-pulse" />
                Algorithm B (Red Pathfinder)
              </label>
              <select
                id="path-algo-b-select"
                disabled={isRacing}
                value={algoB}
                onChange={(e) => {
                  setAlgoB(e.target.value as PathfindingAlgorithmId);
                  resetPathState();
                }}
                className="w-full bg-[#1F1F1F] text-white border border-white/10 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:border-red-500 disabled:opacity-60 cursor-pointer"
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
              <button
                id="start-path-race-btn"
                onClick={startRace}
                className="flex items-center gap-2 bg-[#E62B1E] hover:bg-[#C6261A] text-white font-bold py-2.5 px-5 rounded-xl transition shadow-lg shadow-red-900/30 active:scale-95"
              >
                <Play className="w-4 h-4 fill-white" />
                {isPaused ? "Resume Race" : "Start Race 🏁"}
              </button>
            ) : (
              <button
                id="pause-path-race-btn"
                onClick={pauseRace}
                className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-5 rounded-xl transition shadow-lg shadow-amber-900/30 active:scale-95"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
            )}

            <button
              id="step-path-race-btn"
              disabled={isRacing && !isPaused}
              onClick={stepForward}
              title="Step forward 1 tick"
              className="flex items-center gap-1.5 bg-[#1F1F1F] hover:bg-[#2A2A2A] text-white border border-white/10 py-2.5 px-3.5 rounded-xl transition disabled:opacity-40"
            >
              <StepForward className="w-4 h-4" />
              Step
            </button>

            <button
              id="reset-path-race-btn"
              onClick={resetPathState}
              title="Reset Search"
              className="flex items-center gap-1.5 bg-[#1F1F1F] hover:bg-[#2A2A2A] text-white border border-white/10 py-2.5 px-3.5 rounded-xl transition"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>

            <button
              id="path-sound-toggle-btn"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? "Mute audio tones" : "Enable sonification tones"}
              className={`flex items-center gap-1.5 border py-2.5 px-3.5 rounded-xl transition ${
                soundEnabled
                  ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-400"
                  : "bg-[#1F1F1F] border-white/10 text-neutral-400 hover:text-white"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Maze Presets & Speed Slider */}
        <div className="mt-5 pt-5 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm">
          {/* Maze Presets */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-neutral-400 font-medium">Maze Preset:</span>
            {(["empty", "random", "divider", "spiral"] as const).map((preset) => (
              <button
                key={preset}
                disabled={isRacing}
                onClick={() => applyPreset(preset)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold capitalize border border-white/10 hover:bg-white/10 text-neutral-300 transition"
              >
                {preset}
              </button>
            ))}
            <span className="text-xs text-neutral-500 ml-2">
              (Click any grid cell to toggle wall)
            </span>
          </div>

          {/* Speed Slider */}
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-400 whitespace-nowrap flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Delay: <span className="text-white font-bold">{speedMs}ms</span>
            </label>
            <input
              id="path-speed-slider"
              type="range"
              min="5"
              max="150"
              step="5"
              value={speedMs}
              onChange={(e) => setSpeedMs(parseInt(e.target.value, 10))}
              className="w-36 accent-amber-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Live Side-by-Side Performance HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* HUD - Side A */}
        <div
          className={`relative rounded-2xl p-5 border transition-all duration-300 ${
            winner === "A"
              ? "bg-gradient-to-b from-cyan-950/40 to-[#1A1A1A] border-cyan-400 shadow-xl shadow-cyan-950/40"
              : "bg-[#1A1A1A] border-white/10"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-cyan-400" />
              <h3 className="text-xl font-bold text-white">
                {PATHFINDING_ALGORITHMS[algoA].name}
              </h3>
            </div>
            {winner === "A" ? (
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider bg-cyan-500 text-black px-3 py-1 rounded-full shadow-lg shadow-cyan-500/30 animate-bounce">
                <Trophy className="w-3.5 h-3.5 fill-black" /> Winner 🏆
              </span>
            ) : metricsA.status === "finished" ? (
              <span className="text-xs font-bold text-neutral-400 bg-white/10 px-2.5 py-1 rounded-full">
                Reached Goal 🎯
              </span>
            ) : metricsA.status === "running" ? (
              <span className="text-xs font-bold text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2.5 py-1 rounded-full animate-pulse">
                Searching...
              </span>
            ) : (
              <span className="text-xs font-semibold text-neutral-500 bg-white/5 px-2.5 py-1 rounded-full">
                Ready
              </span>
            )}
          </div>

          {/* Complexity Badges */}
          <div className="flex flex-wrap gap-2 text-xs mb-4">
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Time: <strong>{PATHFINDING_ALGORITHMS[algoA].timeComplexity}</strong>
            </span>
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Space: <strong>{PATHFINDING_ALGORITHMS[algoA].spaceComplexity}</strong>
            </span>
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Optimal:{" "}
              <strong>
                {PATHFINDING_ALGORITHMS[algoA].guaranteesShortestPath ? "Yes" : "No"}
              </strong>
            </span>
          </div>

          {/* Live Metrics */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5">
                Nodes Visited
              </span>
              <span className="text-lg font-black text-cyan-400">
                {metricsA.operations}
              </span>
            </div>
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5">
                Path Length
              </span>
              <span className="text-lg font-black text-white">
                {pathA.length > 0 ? `${pathA.length} steps` : "—"}
              </span>
            </div>
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5 flex items-center justify-center gap-1">
                <Clock className="w-2.5 h-2.5" /> Time
              </span>
              <span className="text-lg font-black text-amber-400">
                {metricsA.executionTimeMs}ms
              </span>
            </div>
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5 flex items-center justify-center gap-1">
                <Layers className="w-2.5 h-2.5" /> Aux Memory
              </span>
              <span className="text-xs font-semibold text-emerald-400 truncate block">
                {metricsA.auxMemory}
              </span>
            </div>
          </div>
        </div>

        {/* HUD - Side B */}
        <div
          className={`relative rounded-2xl p-5 border transition-all duration-300 ${
            winner === "B"
              ? "bg-gradient-to-b from-red-950/40 to-[#1A1A1A] border-red-400 shadow-xl shadow-red-950/40"
              : "bg-[#1A1A1A] border-white/10"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-400" />
              <h3 className="text-xl font-bold text-white">
                {PATHFINDING_ALGORITHMS[algoB].name}
              </h3>
            </div>
            {winner === "B" ? (
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider bg-red-500 text-white px-3 py-1 rounded-full shadow-lg shadow-red-500/30 animate-bounce">
                <Trophy className="w-3.5 h-3.5 fill-white" /> Winner 🏆
              </span>
            ) : metricsB.status === "finished" ? (
              <span className="text-xs font-bold text-neutral-400 bg-white/10 px-2.5 py-1 rounded-full">
                Reached Goal 🎯
              </span>
            ) : metricsB.status === "running" ? (
              <span className="text-xs font-bold text-red-400 bg-red-950/60 border border-red-500/30 px-2.5 py-1 rounded-full animate-pulse">
                Searching...
              </span>
            ) : (
              <span className="text-xs font-semibold text-neutral-500 bg-white/5 px-2.5 py-1 rounded-full">
                Ready
              </span>
            )}
          </div>

          {/* Complexity Badges */}
          <div className="flex flex-wrap gap-2 text-xs mb-4">
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Time: <strong>{PATHFINDING_ALGORITHMS[algoB].timeComplexity}</strong>
            </span>
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Space: <strong>{PATHFINDING_ALGORITHMS[algoB].spaceComplexity}</strong>
            </span>
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Optimal:{" "}
              <strong>
                {PATHFINDING_ALGORITHMS[algoB].guaranteesShortestPath ? "Yes" : "No"}
              </strong>
            </span>
          </div>

          {/* Live Metrics */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5">
                Nodes Visited
              </span>
              <span className="text-lg font-black text-red-400">
                {metricsB.operations}
              </span>
            </div>
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5">
                Path Length
              </span>
              <span className="text-lg font-black text-white">
                {pathB.length > 0 ? `${pathB.length} steps` : "—"}
              </span>
            </div>
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5 flex items-center justify-center gap-1">
                <Clock className="w-2.5 h-2.5" /> Time
              </span>
              <span className="text-lg font-black text-amber-400">
                {metricsB.executionTimeMs}ms
              </span>
            </div>
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5 flex items-center justify-center gap-1">
                <Layers className="w-2.5 h-2.5" /> Aux Memory
              </span>
              <span className="text-xs font-semibold text-emerald-400 truncate block">
                {metricsB.auxMemory}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Visualizer Split Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Canvas A */}
        <div className="bg-[#141414] border border-cyan-500/20 rounded-2xl p-4 sm:p-5 shadow-inner flex flex-col justify-between">
          <div className="mb-2 flex items-center justify-between text-xs text-neutral-400">
            <span className="font-semibold text-cyan-400">
              Racer A: {PATHFINDING_ALGORITHMS[algoA].name}
            </span>
            <span>Heuristic: {PATHFINDING_ALGORITHMS[algoA].heuristicUsed}</span>
          </div>
          {renderGrid(visitedA, pathA, "cyan")}
        </div>

        {/* Canvas B */}
        <div className="bg-[#141414] border border-red-500/20 rounded-2xl p-4 sm:p-5 shadow-inner flex flex-col justify-between">
          <div className="mb-2 flex items-center justify-between text-xs text-neutral-400">
            <span className="font-semibold text-red-400">
              Racer B: {PATHFINDING_ALGORITHMS[algoB].name}
            </span>
            <span>Heuristic: {PATHFINDING_ALGORITHMS[algoB].heuristicUsed}</span>
          </div>
          {renderGrid(visitedB, pathB, "red")}
        </div>
      </div>

      {/* Analytical Breakdown / Winner Announcement */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-gradient-to-r from-neutral-900 via-[#1A1A1A] to-neutral-900 border border-amber-500/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-amber-400" /> Search Complete
                </span>
                <h4 className="text-2xl sm:text-3xl font-black text-white">
                  {winner === "A"
                    ? `${PATHFINDING_ALGORITHMS[algoA].name} reached the target first! 🏆`
                    : winner === "B"
                    ? `${PATHFINDING_ALGORITHMS[algoB].name} reached the target first! 🏆`
                    : "Simultaneous target discovery!"}
                </h4>
                <p className="text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
                  {winner === "A"
                    ? `${PATHFINDING_ALGORITHMS[algoA].name} explored ${metricsA.operations} nodes to find a path of length ${pathA.length}, compared to ${PATHFINDING_ALGORITHMS[algoB].name} exploring ${metricsB.operations} nodes.`
                    : `${PATHFINDING_ALGORITHMS[algoB].name} explored ${metricsB.operations} nodes to find a path of length ${pathB.length}, compared to ${PATHFINDING_ALGORITHMS[algoA].name} exploring ${metricsA.operations} nodes.`}
                </p>
              </div>

              <div className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-xl p-4">
                <div className="text-right">
                  <span className="text-[11px] text-neutral-400 block">
                    Nodes Saved
                  </span>
                  <span className="text-xl font-black text-emerald-400">
                    {Math.abs(metricsA.operations - metricsB.operations)}
                  </span>
                </div>
                <div className="h-8 w-px bg-white/10" />
                <div>
                  <span className="text-[11px] text-neutral-400 block">
                    Time Delta
                  </span>
                  <span className="text-xl font-black text-amber-400">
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
