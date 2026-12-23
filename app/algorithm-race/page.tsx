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

export default function AlgorithmRacePage() {
  const [raceMode, setRaceMode] = useState<"sorting" | "pathfinding">("sorting");

  return (
    <div className="min-h-screen bg-[#121212] text-[#E0E0E0] font-sans pb-24 selection:bg-[#E62B1E] selection:text-white">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-[#121212]/80 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/get-started"
            className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Topics
          </Link>
          <div className="h-4 w-px bg-white/10 hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E62B1E]" />
            </span>
            <span className="text-sm font-black tracking-wide text-white uppercase">
              AlgoLens Arena
            </span>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex items-center bg-[#1A1A1A] p-1 rounded-xl border border-white/10">
          <button
            id="tab-sorting-race"
            onClick={() => setRaceMode("sorting")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              raceMode === "sorting"
                ? "bg-[#E62B1E] text-white shadow-md shadow-red-900/40"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Sorting Race
          </button>
          <button
            id="tab-pathfinding-race"
            onClick={() => setRaceMode("pathfinding")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              raceMode === "pathfinding"
                ? "bg-[#E62B1E] text-white shadow-md shadow-red-900/40"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Graph & Pathfinding Race
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500/10 via-amber-500/10 to-cyan-500/10 border border-white/10 px-3.5 py-1.5 rounded-full text-xs font-bold text-neutral-300 mb-3"
          >
            <Flame className="w-3.5 h-3.5 text-[#E62B1E]" />
            Dual Visualizer & Side-by-Side Performance Comparison
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-3xl sm:text-5xl font-black text-white tracking-tight"
          >
            Algorithm Race Mode 🏁
          </motion.h1>

          <p className="mt-2 text-sm sm:text-base text-neutral-400 max-w-2xl mx-auto">
            Execute two distinct algorithms on the <strong>exact same dataset simultaneously</strong>.
            Watch real-time element traversals, measure comparison deltas, swap operations, memory
            allocations, and clock live execution speed.
          </p>
        </div>

        {/* Dynamic Race Area */}
        <motion.div
          key={raceMode}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {raceMode === "sorting" ? <SortingRace /> : <PathfindingRace />}
        </motion.div>

        {/* Educational Comparison Guide */}
        <div className="mt-16 bg-[#1A1A1A] border border-white/10 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-4 text-[#F5F5F5]">
            <Info className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold">Why Compare Algorithms Side-by-Side?</h2>
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed">
            In theoretical computer science, Big-O asymptotic notation ($O(N \log N)$ vs $O(N^2)$)
            describes how an algorithm scales as input size approaches infinity. However, in practice:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-xs text-neutral-300">
            <div className="bg-[#121212] p-4 rounded-xl border border-white/5">
              <h3 className="font-bold text-amber-400 mb-1 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Best-Case vs Worst-Case
              </h3>
              <p>
                Insertion Sort runs in linear $O(N)$ time on nearly-sorted data, beating even Quick Sort.
                Try selecting the <strong>Nearly Sorted</strong> preset to observe this live!
              </p>
            </div>
            <div className="bg-[#121212] p-4 rounded-xl border border-white/5">
              <h3 className="font-bold text-cyan-400 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> In-Place vs Memory Overhead
              </h3>
              <p>
                Merge Sort guarantees $O(N \log N)$ worst-case time, but requires $O(N)$ extra memory for
                buffers. In contrast, Quick Sort and Heap Sort operate in-place with $O(1)$ to $O(\log N)$ auxiliary space.
              </p>
            </div>
            <div className="bg-[#121212] p-4 rounded-xl border border-white/5">
              <h3 className="font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> Heuristics in Pathfinding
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
