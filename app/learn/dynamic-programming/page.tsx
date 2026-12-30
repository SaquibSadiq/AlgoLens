"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";
import { Toaster, toast } from "sonner";
import NeumorphicNav from "@/components/neumorphic-nav";
import { useAccent } from "@/lib/accent-theme";
import { fluidSpring, snappyFluidSpring } from "@/lib/fluid-physics";

interface KnapsackItem {
  name: string;
  weight: number;
  value: number;
}

const DEFAULT_ITEMS: KnapsackItem[] = [
  { name: "Gem", weight: 2, value: 3 },
  { name: "Relic", weight: 3, value: 4 },
  { name: "Crown", weight: 4, value: 5 },
  { name: "Tome", weight: 5, value: 6 },
];

export default function DynamicProgrammingPage() {
  const { accentInfo } = useAccent();
  const [capacity, setCapacity] = useState<number>(7);
  const [items] = useState<KnapsackItem[]>(DEFAULT_ITEMS);

  // Tabulation Grid: (items.length + 1) rows, (capacity + 1) columns
  const [grid, setGrid] = useState<number[][]>([]);
  const [currRow, setCurrRow] = useState<number>(1);
  const [currCol, setCurrCol] = useState<number>(0);
  const [activeCell, setActiveCell] = useState<{ r: number; c: number } | null>(null);
  const [depCells, setDepCells] = useState<{ r: number; c: number }[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("Tabulation matrix initialized. Ready to step.");
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  // Initialize DP table
  useEffect(() => {
    resetTable();
  }, [capacity, items]);

  function resetTable() {
    setIsAutoPlaying(false);
    const validCap = Math.max(1, Math.min(20, isNaN(capacity) ? 7 : capacity));
    const initialGrid = Array.from({ length: items.length + 1 }, () =>
      Array(validCap + 1).fill(0)
    );
    setGrid(initialGrid);
    setCurrRow(1);
    setCurrCol(0);
    setActiveCell(null);
    setDepCells([]);
    setIsCompleted(false);
    setStatusMessage("DP table cleared and ready for tabulation.");
  }

  // Step one cell forward in knapsack
  function stepForward() {
    if (isCompleted || currRow > items.length || !grid.length) {
      setIsCompleted(true);
      setIsAutoPlaying(false);
      toast.success("Knapsack tabulation complete!");
      return;
    }

    const item = items[currRow - 1];
    const r = currRow;
    const c = currCol;

    if (!item || !grid[r - 1]) {
      setIsCompleted(true);
      setIsAutoPlaying(false);
      return;
    }

    const withoutItem = grid[r - 1][c] ?? 0;
    let withItem = -1;
    const newDep: { r: number; c: number }[] = [{ r: r - 1, c }];

    if (item.weight <= c && item.weight >= 0) {
      const prevVal = grid[r - 1][c - item.weight] ?? 0;
      withItem = item.value + prevVal;
      newDep.push({ r: r - 1, c: c - item.weight });
    }

    const optimal = Math.max(withoutItem, withItem);
    const newGrid = grid.map((row) => [...row]);
    if (newGrid[r]) {
      newGrid[r][c] = optimal;
      setGrid(newGrid);
    }
    setActiveCell({ r, c });
    setDepCells(newDep);

    setStatusMessage(
      `Item '${item.name}' (wt:${item.weight}, val:$${item.value}) at cap ${c}: max(${withoutItem}, ${
        withItem !== -1 ? withItem : "exceeds"
      }) = ${optimal}`
    );

    // Advance cell coordinate
    if (c + 1 <= capacity) {
      setCurrCol(c + 1);
    } else {
      if (r + 1 <= items.length) {
        setCurrRow(r + 1);
        setCurrCol(0);
      } else {
        setIsCompleted(true);
        setIsAutoPlaying(false);
        setStatusMessage(`Tabulation complete! Maximum achievable value is $${optimal}.`);
        toast.success(`Max Value: $${optimal}`);
      }
    }
  }

  // Auto-play through tabulation
  useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
    if (isAutoPlaying && !isCompleted) {
      timer = setTimeout(() => {
        stepForward();
      }, 350);
    } else if (isCompleted) {
      setIsAutoPlaying(false);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isAutoPlaying, currRow, currCol, isCompleted, grid]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-accent/30 selection:text-foreground">
      <NeumorphicNav
        currentTitle="Dynamic Programming Studio"
        category="Optimization & DP"
        backHref="/get-started"
      />

      <div className="flex flex-col lg:flex-row flex-1 p-3 sm:p-6 lg:p-8 gap-6 max-w-7xl mx-auto w-full">
        {/* Left Console: Controls */}
        <motion.div
          className="w-full lg:w-80 neu-card p-4 sm:p-6 rounded-2xl flex flex-col justify-between shrink-0 space-y-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={fluidSpring}
        >
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                TABULATION MECHANICS
              </span>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                0/1 Knapsack Grid
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Subproblem caching: dp[i][w] stores maximum value achievable using a subset of first i items within weight w.
              </p>
            </div>

            {/* Knapsack Capacity Slider */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                Knapsack Capacity (W): {capacity}
              </label>
              <input
                type="range"
                min="4"
                max="9"
                value={capacity}
                disabled={isAutoPlaying}
                onChange={(e) => setCapacity(parseInt(e.target.value))}
                className="w-full accent-[var(--accent-primary)] cursor-pointer"
              />
            </div>

            {/* Available Items Preview */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                Item Candidates
              </span>
              <div className="space-y-1.5 font-mono text-xs">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded-xl flex items-center justify-between ${
                      currRow - 1 === idx ? "neu-flat border border-accent/40 font-bold" : "neu-inset text-muted-foreground"
                    }`}
                  >
                    <span>{item.name}</span>
                    <span>Wt: {item.weight} | Val: ${item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stepper Controls */}
            <div className="space-y-2 pt-1">
              <motion.button
                onClick={stepForward}
                disabled={isCompleted || isAutoPlaying}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="w-full py-2.5 neu-button-accent text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Next Tabulation Step</span>
              </motion.button>
              <motion.button
                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                disabled={isCompleted}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="w-full py-2 neu-button text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2 text-foreground"
              >
                {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isAutoPlaying ? "Pause Auto-Fill" : "Auto-Fill Tabulation"}</span>
              </motion.button>
              <motion.button
                onClick={resetTable}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="w-full py-2 neu-button text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-muted-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Matrix
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Right Pane: Matrix Grid Stage */}
        <motion.div
          className="flex-1 neu-card p-4 sm:p-8 rounded-2xl flex flex-col justify-start overflow-y-auto space-y-6"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={fluidSpring}
        >
          {/* Header Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 dark:border-white/5 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-foreground">
                Tabulation DP Matrix
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Bottom-up 2D memoization table with fluid spring subproblem dependency highlights
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Dimensions</span>
                <span className="text-sm font-mono font-black" style={{ color: accentInfo.hex }}>
                  {items.length + 1} × {capacity + 1}
                </span>
              </div>
              <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Optimal</span>
                <span className="text-sm font-mono font-black text-foreground">
                  ${grid[items.length]?.[capacity] || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Tabulation Table */}
          <div className="neu-inset p-2.5 sm:p-6 rounded-2xl overflow-x-auto">
            <table className="w-full border-collapse font-mono text-center min-w-[500px]">
              <thead>
                <tr>
                  <th className="p-2 text-[10px] font-bold text-muted-foreground uppercase border-b border-black/5 dark:border-white/5">
                    Item \ Cap
                  </th>
                  {Array.from({ length: capacity + 1 }, (_, w) => (
                    <th
                      key={w}
                      className="p-2 text-xs font-black text-muted-foreground border-b border-black/5 dark:border-white/5"
                    >
                      w={w}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grid.map((row, r) => (
                  <tr key={r}>
                    {/* Row Header */}
                    <td className="p-2 text-xs font-bold text-left border-r border-black/5 dark:border-white/5">
                      {r === 0 ? "Base (0)" : `${items[r - 1].name} (${items[r - 1].weight}kg)`}
                    </td>
                    {/* Row Cells */}
                    {row.map((val, c) => {
                      const isActive = activeCell?.r === r && activeCell?.c === c;
                      const isDep = depCells.some((d) => d.r === r && d.c === c);

                      return (
                        <td key={c} className="p-1 sm:p-1.5">
                          <motion.div
                            animate={{
                              scale: isActive ? 1.15 : isDep ? 1.05 : 1,
                            }}
                            transition={snappyFluidSpring}
                            className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-xs font-black transition-colors ${
                              isActive
                                ? "neu-button-accent text-white shadow-lg"
                                : isDep
                                ? "neu-flat border-2 border-dashed border-accent font-bold"
                                : "neu-flat text-foreground"
                            }`}
                          >
                            {val}
                          </motion.div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Console Feedback Status */}
          <div className="neu-inset p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                Recurrence Evaluation
              </span>
              <p className="text-xs font-mono font-medium text-foreground mt-0.5">
                {statusMessage}
              </p>
            </div>
            {isAutoPlaying && (
              <div
                className="w-2.5 h-2.5 rounded-full animate-ping"
                style={{ backgroundColor: accentInfo.hex }}
              />
            )}
          </div>

          {/* Theory Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Time Complexity</span>
              <span className="text-base font-bold font-mono text-emerald-500">O(N × W)</span>
              <p className="text-[11px] text-muted-foreground mt-1">Pseudo-polynomial runtime where N is number of items and W is capacity.</p>
            </div>
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Space Complexity</span>
              <span className="text-base font-bold font-mono text-sky-500">O(N × W) or O(W)</span>
              <p className="text-[11px] text-muted-foreground mt-1">Can be optimized to single rolling 1D array since each row only depends on row above.</p>
            </div>
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Optimal Substructure</span>
              <span className="text-base font-bold font-mono text-amber-500">Overlap Property</span>
              <p className="text-[11px] text-muted-foreground mt-1">Subproblem solutions combine to construct the globally optimal solution.</p>
            </div>
          </div>
        </motion.div>
      </div>
      <Toaster position="bottom-right" />
    </div>
  );
}
