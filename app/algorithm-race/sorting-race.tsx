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
import { useAccent } from "@/lib/accent-theme";
import { fluidSpring, snappyFluidSpring, fluidBarAnimation } from "@/lib/fluid-physics";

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
  const { accentInfo, nextAccent } = useAccent();
  const [algoA, setAlgoA] = useState<SortingAlgorithmId>("quickSort");
  const [algoB, setAlgoB] = useState<SortingAlgorithmId>("mergeSort");

  // Dynamic bar coloring ensuring high contrast against base racer color
  const getBarColor = (
    baseHex: string,
    isComp: boolean,
    isSwap: boolean,
    isSorted: boolean
  ) => {
    if (isSorted) return "#10B981"; // Emerald-500
    if (isSwap) return baseHex === "#EF4444" ? "#F59E0B" : "#EF4444"; // Rose-500 (or Amber if base is red)
    if (isComp)
      return baseHex === "#EAB308" || baseHex === "#F59E0B"
        ? "#06B6D4"
        : "#F59E0B"; // Amber-400 (or Cyan if base is yellow)
    return baseHex;
  };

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
    <div className="w-full flex flex-col space-y-6 text-foreground">
      {/* Control Console */}
      <div className="neu-card p-4 sm:p-6 border border-white/40 dark:border-white/5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Algorithm Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {/* Algorithm A Selection */}
            <div className="neu-inset rounded-2xl p-3.5">
              <label
                className="text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 mb-2"
                style={{ color: accentInfo.hex }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block animate-pulse"
                  style={{ backgroundColor: accentInfo.hex }}
                />
                Algorithm A ({accentInfo.name} Racer)
              </label>
              <select
                id="algo-a-select"
                disabled={isRacing}
                value={algoA}
                onChange={(e) => {
                  setAlgoA(e.target.value as SortingAlgorithmId);
                  initArray();
                }}
                className="w-full neu-flat text-foreground border border-black/5 dark:border-white/10 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none disabled:opacity-60 cursor-pointer transition-all"
              >
                {Object.values(SORTING_ALGORITHMS).map((alg) => (
                  <option key={alg.id} value={alg.id} className="bg-background text-foreground">
                    {alg.name} — {alg.avgTime}
                  </option>
                ))}
              </select>
            </div>

            {/* Algorithm B Selection */}
            <div className="neu-inset rounded-2xl p-3.5">
              <label
                className="text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 mb-2"
                style={{ color: nextAccent.info.hex }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block animate-pulse"
                  style={{ backgroundColor: nextAccent.info.hex }}
                />
                Algorithm B ({nextAccent.info.name} Racer)
              </label>
              <select
                id="algo-b-select"
                disabled={isRacing}
                value={algoB}
                onChange={(e) => {
                  setAlgoB(e.target.value as SortingAlgorithmId);
                  initArray();
                }}
                className="w-full neu-flat text-foreground border border-black/5 dark:border-white/10 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none disabled:opacity-60 cursor-pointer transition-all"
              >
                {Object.values(SORTING_ALGORITHMS).map((alg) => (
                  <option key={alg.id} value={alg.id} className="bg-background text-foreground">
                    {alg.name} — {alg.avgTime}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {!isRacing || isPaused ? (
              <motion.button
                id="start-race-btn"
                type="button"
                onClick={startRace}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                transition={snappyFluidSpring}
                className="flex items-center gap-2 neu-button-accent font-bold py-2.5 px-5 rounded-2xl transition shadow-md"
              >
                <Play className="w-4 h-4 fill-white" />
                {isPaused ? "Resume Race" : "Start Race 🏁"}
              </motion.button>
            ) : (
              <motion.button
                id="pause-race-btn"
                type="button"
                onClick={pauseRace}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                transition={snappyFluidSpring}
                className="flex items-center gap-2 neu-button text-amber-500 font-bold py-2.5 px-5 rounded-2xl transition shadow-md"
              >
                <Pause className="w-4 h-4" />
                Pause
              </motion.button>
            )}

            <motion.button
              id="step-race-btn"
              type="button"
              disabled={isRacing && !isPaused}
              onClick={stepForward}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              title="Step forward 1 tick"
              className="flex items-center gap-1.5 neu-button text-foreground py-2.5 px-3.5 rounded-2xl transition disabled:opacity-40 font-semibold"
            >
              <StepForward className="w-4 h-4" />
              Step
            </motion.button>

            <motion.button
              id="reset-race-btn"
              type="button"
              onClick={resetRace}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              title="Reset Dataset"
              className="flex items-center gap-1.5 neu-button text-foreground py-2.5 px-3.5 rounded-2xl transition font-semibold"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </motion.button>

            <motion.button
              id="sound-toggle-btn"
              type="button"
              onClick={handleToggleSound}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              title={soundEnabled ? "Mute audio tones" : "Enable sonification tones"}
              className={`flex items-center gap-1.5 py-2.5 px-3.5 rounded-2xl transition font-semibold ${
                soundEnabled
                  ? "neu-inset text-emerald-500 font-bold"
                  : "neu-button text-muted-foreground hover:text-foreground"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Dataset Generator & Settings Bar */}
        <div className="mt-5 pt-5 border-t border-black/5 dark:border-white/5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-sm">
          {/* Dataset Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground font-semibold">Dataset:</span>
            {(["random", "nearlySorted", "reversed", "duplicates"] as const).map(
              (type) => (
                <motion.button
                  key={type}
                  type="button"
                  disabled={isRacing}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setDatasetType(type);
                    initArray(generateDataset(arraySize, type));
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition ${
                    datasetType === type
                      ? "neu-inset text-foreground font-bold"
                      : "neu-flat hover:neu-convex text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {type === "nearlySorted"
                    ? "Nearly Sorted"
                    : type === "reversed"
                    ? "Reversed"
                    : type}
                </motion.button>
              )
            )}
            <button
              type="button"
              disabled={isRacing}
              onClick={() => setShowCustomInput(!showCustomInput)}
              className="text-xs hover:underline px-1 font-bold"
              style={{ color: accentInfo.hex }}
            >
              Custom...
            </button>
          </div>

          {/* Size Slider */}
          <div className="flex items-center gap-3 neu-inset px-3 py-2 rounded-2xl">
            <label className="text-xs text-muted-foreground whitespace-nowrap font-medium">
              Size: <span className="text-foreground font-bold font-mono">{arraySize}</span>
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
              className="w-full cursor-pointer accent-current"
              style={{ accentColor: accentInfo.hex }}
            />
          </div>

          {/* Speed Slider */}
          <div className="flex items-center gap-3 neu-inset px-3 py-2 rounded-2xl">
            <label className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1 font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Delay: <span className="text-foreground font-bold font-mono">{speedMs}ms</span>
            </label>
            <input
              id="speed-slider"
              type="range"
              min="5"
              max="250"
              step="5"
              value={speedMs}
              onChange={(e) => setSpeedMs(parseInt(e.target.value, 10))}
              className="w-full cursor-pointer accent-amber-500"
            />
          </div>
        </div>

        {/* Custom Input Modal / Collapsible */}
        {showCustomInput && (
          <form
            onSubmit={handleCustomInputSubmit}
            className="mt-4 p-3 neu-inset rounded-2xl flex flex-wrap items-center gap-3"
          >
            <input
              type="text"
              placeholder="e.g. 45, 12, 89, 23, 7, 56, 34, 99"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="flex-1 min-w-[200px] neu-flat text-foreground border border-black/5 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="neu-button-accent text-white text-xs font-bold px-3 py-1.5 rounded-xl transition"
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
          className={`relative rounded-3xl p-5 transition-all duration-300 border border-white/40 dark:border-white/5 ${
            winner === "A"
              ? "neu-card-elevated ring-2"
              : "neu-card"
          }`}
          style={{ borderColor: winner === "A" ? accentInfo.hex : undefined }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-full shadow-md"
                style={{ backgroundColor: accentInfo.hex }}
              />
              <h3 className="text-xl font-bold text-foreground">
                {SORTING_ALGORITHMS[algoA].name}
              </h3>
            </div>
            {winner === "A" ? (
              <span
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg animate-bounce"
                style={{
                  backgroundColor: accentInfo.hex,
                  color: accentInfo.hex === "#FFFFFF" ? "#12141A" : "#FFFFFF",
                }}
              >
                <Trophy
                  className="w-3.5 h-3.5"
                  style={{ fill: accentInfo.hex === "#FFFFFF" ? "#12141A" : "#FFFFFF" }}
                />{" "}
                Winner 🏆
              </span>
            ) : metricsA.status === "finished" ? (
              <span className="text-xs font-bold text-muted-foreground neu-inset px-3 py-1 rounded-full">
                Finished
              </span>
            ) : metricsA.status === "running" ? (
              <span
                className="text-xs font-bold neu-inset px-3 py-1 rounded-full animate-pulse"
                style={{ color: accentInfo.hex }}
              >
                Running...
              </span>
            ) : (
              <span className="text-xs font-semibold text-muted-foreground neu-flat-sm px-3 py-1 rounded-full">
                Ready
              </span>
            )}
          </div>

          {/* Big-O Badges */}
          <div className="flex flex-wrap gap-2 text-xs mb-4">
            <span className="neu-inset-sm text-foreground px-2.5 py-1 rounded-lg font-mono">
              Avg: <strong>{SORTING_ALGORITHMS[algoA].avgTime}</strong>
            </span>
            <span className="neu-inset-sm text-foreground px-2.5 py-1 rounded-lg font-mono">
              Worst: <strong>{SORTING_ALGORITHMS[algoA].worstTime}</strong>
            </span>
            <span className="neu-inset-sm text-foreground px-2.5 py-1 rounded-lg font-mono">
              Space: <strong>{SORTING_ALGORITHMS[algoA].spaceComplexity}</strong>
            </span>
          </div>

          {/* Real-Time Metrics Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="neu-inset p-2.5 rounded-2xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 font-bold">
                Comparisons
              </span>
              <span
                className="text-lg font-black font-mono"
                style={{ color: accentInfo.hex }}
              >
                {metricsA.comparisons}
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-2xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 font-bold">
                Swaps / Writes
              </span>
              <span className="text-lg font-black text-foreground font-mono">
                {metricsA.operations}
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-2xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 flex items-center justify-center gap-1 font-bold">
                <Clock className="w-2.5 h-2.5" /> Time
              </span>
              <span className="text-lg font-black text-amber-500 font-mono">
                {metricsA.executionTimeMs}ms
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-2xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 flex items-center justify-center gap-1 font-bold">
                <Layers className="w-2.5 h-2.5" /> Space
              </span>
              <span className="text-xs font-bold text-emerald-500 truncate block mt-1 font-mono">
                {metricsA.auxMemory}
              </span>
            </div>
          </div>
        </div>

        {/* HUD - Side B */}
        <div
          className={`relative rounded-3xl p-5 transition-all duration-300 border border-white/40 dark:border-white/5 ${
            winner === "B"
              ? "neu-card-elevated ring-2"
              : "neu-card"
          }`}
          style={{ borderColor: winner === "B" ? nextAccent.info.hex : undefined }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-full shadow-md"
                style={{ backgroundColor: nextAccent.info.hex }}
              />
              <h3 className="text-xl font-bold text-foreground">
                {SORTING_ALGORITHMS[algoB].name}
              </h3>
            </div>
            {winner === "B" ? (
              <span
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg animate-bounce"
                style={{
                  backgroundColor: nextAccent.info.hex,
                  color: nextAccent.info.hex === "#FFFFFF" ? "#12141A" : "#FFFFFF",
                }}
              >
                <Trophy
                  className="w-3.5 h-3.5"
                  style={{ fill: nextAccent.info.hex === "#FFFFFF" ? "#12141A" : "#FFFFFF" }}
                />{" "}
                Winner 🏆
              </span>
            ) : metricsB.status === "finished" ? (
              <span className="text-xs font-bold text-muted-foreground neu-inset px-3 py-1 rounded-full">
                Finished
              </span>
            ) : metricsB.status === "running" ? (
              <span
                className="text-xs font-bold neu-inset px-3 py-1 rounded-full animate-pulse"
                style={{ color: nextAccent.info.hex }}
              >
                Running...
              </span>
            ) : (
              <span className="text-xs font-semibold text-muted-foreground neu-flat-sm px-3 py-1 rounded-full">
                Ready
              </span>
            )}
          </div>

          {/* Big-O Badges */}
          <div className="flex flex-wrap gap-2 text-xs mb-4">
            <span className="neu-inset-sm text-foreground px-2.5 py-1 rounded-lg font-mono">
              Avg: <strong>{SORTING_ALGORITHMS[algoB].avgTime}</strong>
            </span>
            <span className="neu-inset-sm text-foreground px-2.5 py-1 rounded-lg font-mono">
              Worst: <strong>{SORTING_ALGORITHMS[algoB].worstTime}</strong>
            </span>
            <span className="neu-inset-sm text-foreground px-2.5 py-1 rounded-lg font-mono">
              Space: <strong>{SORTING_ALGORITHMS[algoB].spaceComplexity}</strong>
            </span>
          </div>

          {/* Real-Time Metrics Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="neu-inset p-2.5 rounded-2xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 font-bold">
                Comparisons
              </span>
              <span
                className="text-lg font-black font-mono"
                style={{ color: nextAccent.info.hex }}
              >
                {metricsB.comparisons}
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-2xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 font-bold">
                Swaps / Writes
              </span>
              <span className="text-lg font-black text-foreground font-mono">
                {metricsB.operations}
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-2xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 flex items-center justify-center gap-1 font-bold">
                <Clock className="w-2.5 h-2.5" /> Time
              </span>
              <span className="text-lg font-black text-amber-500 font-mono">
                {metricsB.executionTimeMs}ms
              </span>
            </div>
            <div className="neu-inset p-2.5 rounded-2xl">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-0.5 flex items-center justify-center gap-1 font-bold">
                <Layers className="w-2.5 h-2.5" /> Space
              </span>
              <span className="text-xs font-bold text-emerald-500 truncate block mt-1 font-mono">
                {metricsB.auxMemory}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Visualizer Split Canvas with Fluid Squish Physics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Canvas A */}
        <div className="neu-inset rounded-3xl p-3 sm:p-6 shadow-inner flex flex-col justify-end min-h-[340px] overflow-x-auto">
          <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-64 w-full">
            {arrayA.map((val, idx) => {
              const heightPct = Math.max(8, (val / maxVal) * 100);
              const isComp = comparingA.includes(idx);
              const isSwap = swappingA.includes(idx);
              const isSorted = sortedA.has(idx);

              const barColor = getBarColor(accentInfo.hex, isComp, isSwap, isSorted);

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <motion.div
                    layout
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: barColor,
                    }}
                    animate={fluidBarAnimation(isComp || isSwap, isSorted)}
                    className="w-full rounded-t-lg neu-flat transition-colors duration-150"
                  />
                  {arraySize <= 25 && (
                    <span className="text-[9px] text-muted-foreground mt-1 select-none font-mono font-bold">
                      {val}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground border-t border-black/5 dark:border-white/5 pt-2.5 font-mono">
            <span className="font-bold text-foreground flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shadow-sm"
                style={{ backgroundColor: accentInfo.hex }}
              />
              Racer A: {SORTING_ALGORITHMS[algoA].name}
            </span>
            <span className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-amber-400" /> Comp
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-rose-500" /> Swap
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-emerald-500" /> Sorted
              </span>
            </span>
          </div>
        </div>

        {/* Canvas B */}
        <div className="neu-inset rounded-3xl p-3 sm:p-6 shadow-inner flex flex-col justify-end min-h-[340px] overflow-x-auto">
          <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-64 w-full">
            {arrayB.map((val, idx) => {
              const heightPct = Math.max(8, (val / maxVal) * 100);
              const isComp = comparingB.includes(idx);
              const isSwap = swappingB.includes(idx);
              const isSorted = sortedB.has(idx);

              const barColor = getBarColor(nextAccent.info.hex, isComp, isSwap, isSorted);

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <motion.div
                    layout
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: barColor,
                    }}
                    animate={fluidBarAnimation(isComp || isSwap, isSorted)}
                    className="w-full rounded-t-lg neu-flat transition-colors duration-150"
                  />
                  {arraySize <= 25 && (
                    <span className="text-[9px] text-muted-foreground mt-1 select-none font-mono font-bold">
                      {val}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground border-t border-black/5 dark:border-white/5 pt-2.5 font-mono">
            <span className="font-bold text-foreground flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shadow-sm"
                style={{ backgroundColor: nextAccent.info.hex }}
              />
              Racer B: {SORTING_ALGORITHMS[algoB].name}
            </span>
            <span className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-amber-400" /> Comp
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-rose-500" /> Swap
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-emerald-500" /> Sorted
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Winner Spotlight Card */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={fluidSpring}
            className="neu-card p-6 sm:p-8 relative overflow-hidden border border-white/40 dark:border-white/5"
          >
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="text-xs uppercase tracking-wider font-extrabold flex items-center gap-1.5 mb-1.5 text-amber-500">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Race Finished
                </span>
                <h4 className="text-2xl sm:text-3xl font-black text-foreground">
                  {winner === "Tie"
                    ? "It's a dead heat! Both algorithms finished simultaneously."
                    : `${
                        winner === "A"
                          ? SORTING_ALGORITHMS[algoA].name
                          : SORTING_ALGORITHMS[algoB].name
                      } crossed the finish line first! 🏆`}
                </h4>
                <p className="text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed">
                  {winner === "A"
                    ? `${SORTING_ALGORITHMS[algoA].name} completed in ${metricsA.executionTimeMs}ms with ${metricsA.comparisons} comparisons, outperforming ${SORTING_ALGORITHMS[algoB].name} (${metricsB.executionTimeMs}ms, ${metricsB.comparisons} comparisons).`
                    : winner === "B"
                    ? `${SORTING_ALGORITHMS[algoB].name} completed in ${metricsB.executionTimeMs}ms with ${metricsB.comparisons} comparisons, outperforming ${SORTING_ALGORITHMS[algoA].name} (${metricsA.executionTimeMs}ms, ${metricsA.comparisons} comparisons).`
                    : "Both algorithms exhibited identical operation counts on this input distribution."}
                </p>
              </div>

              {/* Quick Efficiency Metric Delta */}
              <div className="flex items-center gap-4 neu-inset p-4 rounded-2xl">
                <div className="text-right">
                  <span className="text-[11px] text-muted-foreground block font-semibold">
                    Ops Saved
                  </span>
                  <span className="text-xl font-black text-emerald-500 font-mono">
                    {Math.abs(metricsA.comparisons - metricsB.comparisons)}
                  </span>
                </div>
                <div className="h-8 w-px bg-border" />
                <div>
                  <span className="text-[11px] text-muted-foreground block font-semibold">
                    Time Delta
                  </span>
                  <span className="text-xl font-black text-amber-500 font-mono">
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
