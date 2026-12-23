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
  Sparkles,
  Layers,
  Clock,
} from "lucide-react";
import {
  SORTING_ALGORITHMS,
  SortingAlgorithmId,
  RaceMetrics,
} from "./types";
import { createSortGenerator, SortStep } from "./sort-engine";
import { playAlgorithmTone } from "./audio";

const DEFAULT_ARRAY_SIZE = 28;

function generateDataset(
  size: number,
  type: "random" | "nearlySorted" | "reversed" | "duplicates"
): number[] {
  let arr: number[] = [];
  switch (type) {
    case "random":
      arr = Array.from({ length: size }, () => Math.floor(Math.random() * 85) + 12);
      break;
    case "nearlySorted": {
      arr = Array.from({ length: size }, (_, i) => Math.floor((i / size) * 85) + 12);
      const swaps = Math.max(1, Math.floor(size * 0.1));
      for (let s = 0; s < swaps; s++) {
        const i = Math.floor(Math.random() * size);
        const j = Math.floor(Math.random() * size);
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
      }
      break;
    }
    case "reversed":
      arr = Array.from({ length: size }, (_, i) =>
        Math.floor(((size - i) / size) * 85) + 12
      );
      break;
    case "duplicates": {
      const distinct = [18, 36, 54, 72, 90];
      arr = Array.from({ length: size }, () => distinct[Math.floor(Math.random() * distinct.length)]);
      break;
    }
  }
  return arr;
}

export default function SortingRace() {
  const [algoA, setAlgoA] = useState<SortingAlgorithmId>("quickSort");
  const [algoB, setAlgoB] = useState<SortingAlgorithmId>("mergeSort");

  const [arraySize, setArraySize] = useState<number>(DEFAULT_ARRAY_SIZE);
  const [datasetType, setDatasetType] = useState<
    "random" | "nearlySorted" | "reversed" | "duplicates"
  >("random");
  const [customInput, setCustomInput] = useState<string>("");
  const [showCustomInput, setShowCustomInput] = useState<boolean>(false);

  // Master array
  const [baseArray, setBaseArray] = useState<number[]>([]);

  // State for Algo A
  const [arrayA, setArrayA] = useState<number[]>([]);
  const [comparingA, setComparingA] = useState<number[]>([]);
  const [swappingA, setSwappingA] = useState<number[]>([]);
  const [sortedA, setSortedA] = useState<Set<number>>(new Set());
  const [metricsA, setMetricsA] = useState<RaceMetrics>({
    comparisons: 0,
    operations: 0,
    auxMemory: SORTING_ALGORITHMS[algoA].spaceComplexity,
    executionTimeMs: 0,
    status: "idle",
  });

  // State for Algo B
  const [arrayB, setArrayB] = useState<number[]>([]);
  const [comparingB, setComparingB] = useState<number[]>([]);
  const [swappingB, setSwappingB] = useState<number[]>([]);
  const [sortedB, setSortedB] = useState<Set<number>>(new Set());
  const [metricsB, setMetricsB] = useState<RaceMetrics>({
    comparisons: 0,
    operations: 0,
    auxMemory: SORTING_ALGORITHMS[algoB].spaceComplexity,
    executionTimeMs: 0,
    status: "idle",
  });

  // Race control states
  const [isRacing, setIsRacing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speedMs, setSpeedMs] = useState<number>(35); // delay in ms
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Winners and finished times
  const [winner, setWinner] = useState<"A" | "B" | "Tie" | null>(null);

  // Generator and Timer references
  const genARef = useRef<Generator<SortStep, void, unknown> | null>(null);
  const genBRef = useRef<Generator<SortStep, void, unknown> | null>(null);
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

  // Initialize or reset base array
  const initArray = useCallback(
    (arr?: number[]) => {
      const fresh = arr || generateDataset(arraySize, datasetType);
      setBaseArray([...fresh]);
      setArrayA([...fresh]);
      setArrayB([...fresh]);
      setComparingA([]);
      setComparingB([]);
      setSwappingA([]);
      setSwappingB([]);
      setSortedA(new Set());
      setSortedB(new Set());
      setWinner(null);
      finishTimeARef.current = null;
      finishTimeBRef.current = null;

      setMetricsA({
        comparisons: 0,
        operations: 0,
        auxMemory: SORTING_ALGORITHMS[algoA].spaceComplexity,
        executionTimeMs: 0,
        status: "idle",
      });
      setMetricsB({
        comparisons: 0,
        operations: 0,
        auxMemory: SORTING_ALGORITHMS[algoB].spaceComplexity,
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
    },
    [arraySize, datasetType, algoA, algoB]
  );

  useEffect(() => {
    initArray();
  }, [initArray]);

  // Advance single step for Algorithm A
  const stepAlgoA = useCallback(() => {
    if (!genARef.current) return false;
    const res = genARef.current.next();
    if (res.done) {
      if (!finishTimeARef.current) {
        finishTimeARef.current = performance.now();
      }
      setComparingA([]);
      setSwappingA([]);
      setSortedA(new Set(Array.from({ length: arraySize }, (_, i) => i)));
      setMetricsA((prev) => ({
        ...prev,
        status: "finished",
        executionTimeMs: Math.round(finishTimeARef.current! - startTimeRef.current),
      }));
      return false;
    }

    const step = res.value;
    if (step.type === "compare") {
      setComparingA(step.indices);
      setSwappingA([]);
      setMetricsA((prev) => ({ ...prev, comparisons: prev.comparisons + 1 }));
      if (soundRef.current && arrayA[step.indices[0]]) {
        playAlgorithmTone(arrayA[step.indices[0]]);
      }
    } else if (step.type === "swap") {
      setArrayA([...step.newArray]);
      setSwappingA(step.indices);
      setComparingA([]);
      setMetricsA((prev) => ({ ...prev, operations: prev.operations + 1 }));
      if (soundRef.current && step.newArray[step.indices[0]]) {
        playAlgorithmTone(step.newArray[step.indices[0]]);
      }
    } else if (step.type === "overwrite") {
      setArrayA([...step.newArray]);
      setSwappingA([step.index]);
      setComparingA([]);
      setMetricsA((prev) => ({ ...prev, operations: prev.operations + 1 }));
      if (soundRef.current) {
        playAlgorithmTone(step.value);
      }
    } else if (step.type === "sorted") {
      setSortedA(new Set(step.indices));
    } else if (step.type === "memory") {
      setMetricsA((prev) => ({ ...prev, auxMemory: step.description }));
    }
    return true;
  }, [arrayA, arraySize]);

  // Advance single step for Algorithm B
  const stepAlgoB = useCallback(() => {
    if (!genBRef.current) return false;
    const res = genBRef.current.next();
    if (res.done) {
      if (!finishTimeBRef.current) {
        finishTimeBRef.current = performance.now();
      }
      setComparingB([]);
      setSwappingB([]);
      setSortedB(new Set(Array.from({ length: arraySize }, (_, i) => i)));
      setMetricsB((prev) => ({
        ...prev,
        status: "finished",
        executionTimeMs: Math.round(finishTimeBRef.current! - startTimeRef.current),
      }));
      return false;
    }

    const step = res.value;
    if (step.type === "compare") {
      setComparingB(step.indices);
      setSwappingB([]);
      setMetricsB((prev) => ({ ...prev, comparisons: prev.comparisons + 1 }));
      if (soundRef.current && arrayB[step.indices[0]]) {
        playAlgorithmTone(arrayB[step.indices[0]]);
      }
    } else if (step.type === "swap") {
      setArrayB([...step.newArray]);
      setSwappingB(step.indices);
      setComparingB([]);
      setMetricsB((prev) => ({ ...prev, operations: prev.operations + 1 }));
      if (soundRef.current && step.newArray[step.indices[0]]) {
        playAlgorithmTone(step.newArray[step.indices[0]]);
      }
    } else if (step.type === "overwrite") {
      setArrayB([...step.newArray]);
      setSwappingB([step.index]);
      setComparingB([]);
      setMetricsB((prev) => ({ ...prev, operations: prev.operations + 1 }));
      if (soundRef.current) {
        playAlgorithmTone(step.value);
      }
    } else if (step.type === "sorted") {
      setSortedB(new Set(step.indices));
    } else if (step.type === "memory") {
      setMetricsB((prev) => ({ ...prev, auxMemory: step.description }));
    }
    return true;
  }, [arrayB, arraySize]);

  // Main synchronous lock-step race loop
  const runRaceLoop = useCallback(() => {
    if (!isRacingRef.current || isPausedRef.current) return;

    const moreA = stepAlgoA();
    const moreB = stepAlgoB();

    // Live update execution times
    const now = performance.now();
    if (moreA) {
      setMetricsA((prev) => ({
        ...prev,
        executionTimeMs: Math.round(now - startTimeRef.current),
      }));
    }
    if (moreB) {
      setMetricsB((prev) => ({
        ...prev,
        executionTimeMs: Math.round(now - startTimeRef.current),
      }));
    }

    // Determine winner the moment one finishes first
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

  // Start or resume race
  const startRace = () => {
    if (isPaused) {
      setIsPaused(false);
      setIsRacing(true);
      return;
    }

    // New race start
    genARef.current = createSortGenerator(algoA, [...baseArray]);
    genBRef.current = createSortGenerator(algoB, [...baseArray]);
    startTimeRef.current = performance.now();
    finishTimeARef.current = null;
    finishTimeBRef.current = null;
    setWinner(null);

    setMetricsA((prev) => ({ ...prev, status: "running", rank: undefined }));
    setMetricsB((prev) => ({ ...prev, status: "running", rank: undefined }));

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

  const resetRace = () => {
    initArray();
  };

  // Trigger loop execution when isRacing or isPaused changes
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

  const handleCustomInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const parsed = customInput
      .split(/[\s,]+/)
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0 && n <= 100);

    if (parsed.length >= 4) {
      setArraySize(parsed.length);
      initArray(parsed);
      setShowCustomInput(false);
    }
  };

  const maxVal = Math.max(...baseArray, 100);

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
                Algorithm A (Blue Racer)
              </label>
              <select
                id="algo-a-select"
                disabled={isRacing}
                value={algoA}
                onChange={(e) => {
                  setAlgoA(e.target.value as SortingAlgorithmId);
                  initArray();
                }}
                className="w-full bg-[#1F1F1F] text-white border border-white/10 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:border-cyan-500 disabled:opacity-60 cursor-pointer"
              >
                {Object.values(SORTING_ALGORITHMS).map((alg) => (
                  <option key={alg.id} value={alg.id}>
                    {alg.name} — {alg.avgTime}
                  </option>
                ))}
              </select>
            </div>

            {/* Algorithm B Selection */}
            <div className="bg-[#121212] border border-red-500/30 rounded-xl p-3">
              <label className="text-xs uppercase tracking-wider text-red-400 font-semibold flex items-center gap-1.5 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block animate-pulse" />
                Algorithm B (Red Racer)
              </label>
              <select
                id="algo-b-select"
                disabled={isRacing}
                value={algoB}
                onChange={(e) => {
                  setAlgoB(e.target.value as SortingAlgorithmId);
                  initArray();
                }}
                className="w-full bg-[#1F1F1F] text-white border border-white/10 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:border-red-500 disabled:opacity-60 cursor-pointer"
              >
                {Object.values(SORTING_ALGORITHMS).map((alg) => (
                  <option key={alg.id} value={alg.id}>
                    {alg.name} — {alg.avgTime}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {!isRacing || isPaused ? (
              <button
                id="start-race-btn"
                onClick={startRace}
                className="flex items-center gap-2 bg-[#E62B1E] hover:bg-[#C6261A] text-white font-bold py-2.5 px-5 rounded-xl transition shadow-lg shadow-red-900/30 active:scale-95"
              >
                <Play className="w-4 h-4 fill-white" />
                {isPaused ? "Resume Race" : "Start Race 🏁"}
              </button>
            ) : (
              <button
                id="pause-race-btn"
                onClick={pauseRace}
                className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-5 rounded-xl transition shadow-lg shadow-amber-900/30 active:scale-95"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
            )}

            <button
              id="step-race-btn"
              disabled={isRacing && !isPaused}
              onClick={stepForward}
              title="Step forward 1 tick"
              className="flex items-center gap-1.5 bg-[#1F1F1F] hover:bg-[#2A2A2A] text-white border border-white/10 py-2.5 px-3.5 rounded-xl transition disabled:opacity-40"
            >
              <StepForward className="w-4 h-4" />
              Step
            </button>

            <button
              id="reset-race-btn"
              onClick={resetRace}
              title="Reset Dataset"
              className="flex items-center gap-1.5 bg-[#1F1F1F] hover:bg-[#2A2A2A] text-white border border-white/10 py-2.5 px-3.5 rounded-xl transition"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>

            <button
              id="sound-toggle-btn"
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

        {/* Dataset Generator & Settings Bar */}
        <div className="mt-5 pt-5 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-sm">
          {/* Dataset Presets */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-neutral-400 font-medium">Dataset:</span>
            {(["random", "nearlySorted", "reversed", "duplicates"] as const).map(
              (type) => (
                <button
                  key={type}
                  disabled={isRacing}
                  onClick={() => {
                    setDatasetType(type);
                    initArray(generateDataset(arraySize, type));
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                    datasetType === type
                      ? "bg-white/15 text-white border border-white/30"
                      : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {type === "nearlySorted"
                    ? "Nearly Sorted"
                    : type === "reversed"
                    ? "Reversed"
                    : type}
                </button>
              )
            )}
            <button
              disabled={isRacing}
              onClick={() => setShowCustomInput(!showCustomInput)}
              className="text-xs text-cyan-400 hover:underline px-1 font-medium"
            >
              Custom...
            </button>
          </div>

          {/* Size Slider */}
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-400 whitespace-nowrap">
              Size: <span className="text-white font-bold">{arraySize}</span>
            </label>
            <input
              id="size-slider"
              type="range"
              min="10"
              max="60"
              step="2"
              disabled={isRacing}
              value={arraySize}
              onChange={(e) => {
                const s = parseInt(e.target.value, 10);
                setArraySize(s);
                initArray(generateDataset(s, datasetType));
              }}
              className="w-full accent-[#E62B1E] cursor-pointer"
            />
          </div>

          {/* Speed Slider */}
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-400 whitespace-nowrap flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Delay: <span className="text-white font-bold">{speedMs}ms</span>
            </label>
            <input
              id="speed-slider"
              type="range"
              min="5"
              max="250"
              step="5"
              value={speedMs}
              onChange={(e) => setSpeedMs(parseInt(e.target.value, 10))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Custom Input Modal / Collapsible */}
        {showCustomInput && (
          <form
            onSubmit={handleCustomInputSubmit}
            className="mt-4 p-3 bg-[#121212] border border-cyan-500/40 rounded-xl flex items-center gap-3"
          >
            <input
              type="text"
              placeholder="e.g. 45, 12, 89, 23, 7, 56, 34, 99"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="flex-1 bg-[#1F1F1F] text-white border border-white/10 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition"
            >
              Load Array
            </button>
          </form>
        )}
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
                {SORTING_ALGORITHMS[algoA].name}
              </h3>
            </div>
            {winner === "A" ? (
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider bg-cyan-500 text-black px-3 py-1 rounded-full shadow-lg shadow-cyan-500/30 animate-bounce">
                <Trophy className="w-3.5 h-3.5 fill-black" /> Winner 🏆
              </span>
            ) : metricsA.status === "finished" ? (
              <span className="text-xs font-bold text-neutral-400 bg-white/10 px-2.5 py-1 rounded-full">
                Finished
              </span>
            ) : metricsA.status === "running" ? (
              <span className="text-xs font-bold text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2.5 py-1 rounded-full animate-pulse">
                Running...
              </span>
            ) : (
              <span className="text-xs font-semibold text-neutral-500 bg-white/5 px-2.5 py-1 rounded-full">
                Ready
              </span>
            )}
          </div>

          {/* Big-O Badges */}
          <div className="flex flex-wrap gap-2 text-xs mb-4">
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Avg: <strong>{SORTING_ALGORITHMS[algoA].avgTime}</strong>
            </span>
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Worst: <strong>{SORTING_ALGORITHMS[algoA].worstTime}</strong>
            </span>
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Space: <strong>{SORTING_ALGORITHMS[algoA].spaceComplexity}</strong>
            </span>
          </div>

          {/* Real-Time Metrics Counters */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5">
                Comparisons
              </span>
              <span className="text-lg font-black text-cyan-400">
                {metricsA.comparisons}
              </span>
            </div>
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5">
                Swaps / Writes
              </span>
              <span className="text-lg font-black text-white">
                {metricsA.operations}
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
                {SORTING_ALGORITHMS[algoB].name}
              </h3>
            </div>
            {winner === "B" ? (
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider bg-red-500 text-white px-3 py-1 rounded-full shadow-lg shadow-red-500/30 animate-bounce">
                <Trophy className="w-3.5 h-3.5 fill-white" /> Winner 🏆
              </span>
            ) : metricsB.status === "finished" ? (
              <span className="text-xs font-bold text-neutral-400 bg-white/10 px-2.5 py-1 rounded-full">
                Finished
              </span>
            ) : metricsB.status === "running" ? (
              <span className="text-xs font-bold text-red-400 bg-red-950/60 border border-red-500/30 px-2.5 py-1 rounded-full animate-pulse">
                Running...
              </span>
            ) : (
              <span className="text-xs font-semibold text-neutral-500 bg-white/5 px-2.5 py-1 rounded-full">
                Ready
              </span>
            )}
          </div>

          {/* Big-O Badges */}
          <div className="flex flex-wrap gap-2 text-xs mb-4">
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Avg: <strong>{SORTING_ALGORITHMS[algoB].avgTime}</strong>
            </span>
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Worst: <strong>{SORTING_ALGORITHMS[algoB].worstTime}</strong>
            </span>
            <span className="bg-white/5 border border-white/10 text-neutral-300 px-2 py-0.5 rounded">
              Space: <strong>{SORTING_ALGORITHMS[algoB].spaceComplexity}</strong>
            </span>
          </div>

          {/* Real-Time Metrics Counters */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5">
                Comparisons
              </span>
              <span className="text-lg font-black text-red-400">
                {metricsB.comparisons}
              </span>
            </div>
            <div className="bg-[#121212] p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-0.5">
                Swaps / Writes
              </span>
              <span className="text-lg font-black text-white">
                {metricsB.operations}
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
        <div className="bg-[#141414] border border-cyan-500/20 rounded-2xl p-4 sm:p-6 shadow-inner flex flex-col justify-end min-h-[340px]">
          <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-64 w-full">
            {arrayA.map((val, idx) => {
              const heightPct = Math.max(8, (val / maxVal) * 100);
              const isComp = comparingA.includes(idx);
              const isSwap = swappingA.includes(idx);
              const isSorted = sortedA.has(idx);

              let barBg = "bg-neutral-600";
              if (isSwap) barBg = "bg-red-500 shadow-lg shadow-red-500/50 scale-105";
              else if (isComp) barBg = "bg-amber-400 shadow-lg shadow-amber-400/50 scale-105";
              else if (isSorted) barBg = "bg-emerald-500";
              else barBg = "bg-cyan-500/80";

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-sm transition-all duration-75 ${barBg}`}
                  />
                  {arraySize <= 25 && (
                    <span className="text-[9px] text-neutral-400 mt-1 select-none font-mono">
                      {val}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-neutral-400 border-t border-white/5 pt-2">
            <span>Racer A: {SORTING_ALGORITHMS[algoA].name}</span>
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-amber-400" /> Comparing
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-red-500" /> Swap
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-emerald-500" /> Sorted
              </span>
            </span>
          </div>
        </div>

        {/* Canvas B */}
        <div className="bg-[#141414] border border-red-500/20 rounded-2xl p-4 sm:p-6 shadow-inner flex flex-col justify-end min-h-[340px]">
          <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-64 w-full">
            {arrayB.map((val, idx) => {
              const heightPct = Math.max(8, (val / maxVal) * 100);
              const isComp = comparingB.includes(idx);
              const isSwap = swappingB.includes(idx);
              const isSorted = sortedB.has(idx);

              let barBg = "bg-neutral-600";
              if (isSwap) barBg = "bg-amber-400 shadow-lg shadow-amber-400/50 scale-105";
              else if (isComp) barBg = "bg-cyan-400 shadow-lg shadow-cyan-400/50 scale-105";
              else if (isSorted) barBg = "bg-emerald-500";
              else barBg = "bg-[#E62B1E]/80";

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-sm transition-all duration-75 ${barBg}`}
                  />
                  {arraySize <= 25 && (
                    <span className="text-[9px] text-neutral-400 mt-1 select-none font-mono">
                      {val}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-neutral-400 border-t border-white/5 pt-2">
            <span>Racer B: {SORTING_ALGORITHMS[algoB].name}</span>
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-cyan-400" /> Comparing
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-amber-400" /> Swap
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-emerald-500" /> Sorted
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Winner Spotlight & Analytical Breakdown Card */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-gradient-to-r from-neutral-900 via-[#1A1A1A] to-neutral-900 border border-amber-500/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Trophy className="w-48 h-48 text-amber-400" />
            </div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-amber-400" /> Race Completed
                </span>
                <h4 className="text-2xl sm:text-3xl font-black text-white">
                  {winner === "Tie"
                    ? "It's a dead heat! Both algorithms finished simultaneously."
                    : `${
                        winner === "A"
                          ? SORTING_ALGORITHMS[algoA].name
                          : SORTING_ALGORITHMS[algoB].name
                      } crossed the finish line first! 🏆`}
                </h4>
                <p className="text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
                  {winner === "A"
                    ? `${SORTING_ALGORITHMS[algoA].name} completed in ${metricsA.executionTimeMs}ms with ${metricsA.comparisons} comparisons, outperforming ${SORTING_ALGORITHMS[algoB].name} (${metricsB.executionTimeMs}ms, ${metricsB.comparisons} comparisons).`
                    : winner === "B"
                    ? `${SORTING_ALGORITHMS[algoB].name} completed in ${metricsB.executionTimeMs}ms with ${metricsB.comparisons} comparisons, outperforming ${SORTING_ALGORITHMS[algoA].name} (${metricsA.executionTimeMs}ms, ${metricsA.comparisons} comparisons).`
                    : "Both algorithms exhibited identical operation counts on this input distribution."}
                </p>
              </div>

              {/* Quick Efficiency Metric Delta */}
              <div className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-xl p-4">
                <div className="text-right">
                  <span className="text-[11px] text-neutral-400 block">
                    Operations Saved
                  </span>
                  <span className="text-xl font-black text-emerald-400">
                    {Math.abs(metricsA.comparisons - metricsB.comparisons)}
                  </span>
                </div>
                <div className="h-8 w-px bg-white/10" />
                <div>
                  <span className="text-[11px] text-neutral-400 block">
                    Speed Delta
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
