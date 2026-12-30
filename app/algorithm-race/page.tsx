"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BarChart3,
  Compass,
  Flame,
  Info,
  Sparkles,
  Zap,
} from "lucide-react";
import SortingRace from "./sorting-race";
import PathfindingRace from "./pathfinding-race";
import { ThemeControls } from "@/components/theme-controls";
import { FluidBackground } from "@/components/fluid-background";
import { useAccent } from "@/lib/accent-theme";
import { fluidSpring } from "@/lib/fluid-physics";

export default function AlgorithmRacePage() {
  const [raceMode, setRaceMode] = useState<"sorting" | "pathfinding">("sorting");
  const { accentInfo } = useAccent();

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans pb-24 transition-colors duration-300">
      {/* Ambient Fluid Background */}
      <FluidBackground />

      {/* Top Neumorphic Navigation Bar */}
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-black/5 dark:border-white/5 px-3 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/get-started"
            className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground neu-flat hover:neu-convex px-3 py-2 rounded-xl transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} />
            <span>Modules</span>
          </Link>
          <div className="h-4 w-px bg-border hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ backgroundColor: accentInfo.hex }}
              />
              <span
                className="relative inline-flex rounded-full h-2.5 w-2.5"
                style={{ backgroundColor: accentInfo.hex }}
              />
            </span>
            <span className="text-sm font-black tracking-wide text-foreground uppercase font-mono">
              AlgoLens Arena
            </span>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex items-center p-1 rounded-2xl neu-inset gap-1 w-full sm:w-auto justify-center overflow-x-auto order-last sm:order-none">
          <motion.button
            id="tab-sorting-race"
            type="button"
            onClick={() => setRaceMode("sorting")}
            whileTap={{ scale: 0.96 }}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              raceMode === "sorting"
                ? "neu-button-accent text-white shadow-md"
                : "text-muted-foreground hover:text-foreground font-medium"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Sorting Race
          </motion.button>
          <motion.button
            id="tab-pathfinding-race"
            type="button"
            onClick={() => setRaceMode("pathfinding")}
            whileTap={{ scale: 0.96 }}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              raceMode === "pathfinding"
                ? "neu-button-accent text-white shadow-md"
                : "text-muted-foreground hover:text-foreground font-medium"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span><span className="hidden sm:inline">Graph & </span>Pathfinding Race</span>
          </motion.button>
        </div>

        {/* Theme and Paint Brush Controls */}
        <div className="flex items-center">
          <ThemeControls showLabels />
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={fluidSpring}
            className="inline-flex items-center gap-2 neu-pill px-4 py-1.5 text-xs font-bold text-foreground mb-3 border border-white/40 dark:border-white/5"
          >
            <Flame className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} />
            Dual Visualizer & Side-by-Side Performance Comparison
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...fluidSpring, delay: 0.1 }}
            className="text-3xl sm:text-5xl font-black text-foreground tracking-tight"
          >
            Algorithm Race Mode 🏁
          </motion.h1>

          <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
            Execute two distinct algorithms on the <strong>exact same dataset simultaneously</strong>.
            Watch real-time element traversals, measure comparison deltas, swap operations, and clock live execution speed with fluid dynamics.
          </p>
        </div>

        {/* Dynamic Race Area */}
        <motion.div
          key={raceMode}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={fluidSpring}
        >
          {raceMode === "sorting" ? <SortingRace /> : <PathfindingRace />}
        </motion.div>

        {/* Educational Comparison Guide in Neumorphic Card */}
        <div className="mt-16 neu-card p-6 sm:p-8 border border-white/40 dark:border-white/5">
          <div className="flex items-center gap-2.5 mb-4 text-foreground">
            <Info className="w-5 h-5" style={{ color: accentInfo.hex }} />
            <h2 className="text-xl font-bold">Why Compare Algorithms Side-by-Side?</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            In theoretical computer science, Big-O asymptotic notation ($O(N \log N)$ vs $O(N^2)$)
            describes how an algorithm scales as input size approaches infinity. However, in practice:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 text-xs text-muted-foreground">
            <div className="p-4 rounded-2xl neu-inset">
              <h3 className="font-bold text-foreground mb-1.5 flex items-center gap-1.5" style={{ color: accentInfo.hex }}>
                <Zap className="w-4 h-4" /> Best-Case vs Worst-Case
              </h3>
              <p>
                Insertion Sort runs in linear $O(N)$ time on nearly-sorted data, beating even Quick Sort.
                Try selecting the <strong>Nearly Sorted</strong> preset to observe this live!
              </p>
            </div>
            <div className="p-4 rounded-2xl neu-inset">
              <h3 className="font-bold text-foreground mb-1.5 flex items-center gap-1.5" style={{ color: accentInfo.hex }}>
                <Sparkles className="w-4 h-4" /> In-Place vs Memory Overhead
              </h3>
              <p>
                Merge Sort guarantees $O(N \log N)$ worst-case time, but requires $O(N)$ extra memory for
                buffers. In contrast, Quick Sort and Heap Sort operate in-place with $O(1)$ to $O(\log N)$ auxiliary space.
              </p>
            </div>
            <div className="p-4 rounded-2xl neu-inset">
              <h3 className="font-bold text-foreground mb-1.5 flex items-center gap-1.5" style={{ color: accentInfo.hex }}>
                <Compass className="w-4 h-4" /> Heuristics in Pathfinding
              </h3>
              <p>
                BFS and Dijkstra explore blind uniform ripples across the grid, whereas A* leverages
                Manhattan distance heuristics to focus search directly toward the target, visiting up to 80% fewer nodes.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
