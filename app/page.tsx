'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Sparkles,
  Play,
  Shuffle,
  Zap,
  Layers,
  ArrowRight,
  Code2,
  GitBranch,
  Terminal,
  Activity,
  CheckCircle2,
} from 'lucide-react';

export default function Home() {
  // Interactive mini-visualizer state for Hero section
  const [array, setArray] = useState<number[]>([42, 78, 25, 90, 56, 33, 84, 18, 62, 49]);
  const [activeIndices, setActiveIndices] = useState<number[]>([]);
  const [sortedIndices, setSortedIndices] = useState<number[]>([]);
  const [isSorting, setIsSorting] = useState<boolean>(false);
  const [stepCount, setStepCount] = useState<number>(0);

  const shuffleArray = () => {
    if (isSorting) return;
    const newArr = Array.from({ length: 10 }, () => Math.floor(Math.random() * 80) + 15);
    setArray(newArr);
    setActiveIndices([]);
    setSortedIndices([]);
    setStepCount(0);
  };

  const runBubbleStep = async () => {
    if (isSorting) return;
    setIsSorting(true);
    const arr = [...array];
    let steps = 0;

    for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        setActiveIndices([j, j + 1]);
        steps++;
        setStepCount(steps);
        await new Promise((r) => setTimeout(r, 180));

        if (arr[j] > arr[j + 1]) {
          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          setArray([...arr]);
          await new Promise((r) => setTimeout(r, 180));
        }
      }
      setSortedIndices((prev) => [...prev, arr.length - 1 - i]);
    }
    setSortedIndices(Array.from({ length: 10 }, (_, i) => i));
    setActiveIndices([]);
    setIsSorting(false);
  };

  return (
    <div className="relative min-h-screen bg-[#07080E] text-[#F3F4F6] font-sans overflow-x-hidden selection:bg-violet-500/30 selection:text-cyan-300">
      {/* Dynamic Ambient Background Mesh */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-[140px]" />
        <div className="absolute top-1/4 -right-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-[150px]" />
        <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-indigo-600/15 rounded-full blur-[160px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Floating Glassmorphic Top Navigation */}
      <header className="relative z-50 max-w-7xl mx-auto px-6 pt-6">
        <nav className="flex items-center justify-between px-6 py-3.5 rounded-full bg-white/[0.03] backdrop-blur-xl border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.6)]">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                AlgoLens
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-500/20 text-cyan-300 border border-violet-500/30">
                v2.0
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-6 text-sm text-slate-400">
            <Link href="/learn/sorting-algorithms" className="hover:text-cyan-300 transition-colors">
              Sorting
            </Link>
            <Link href="/learn/searching-algorithms" className="hover:text-cyan-300 transition-colors">
              Searching
            </Link>
            <Link href="/learn/graphs" className="hover:text-cyan-300 transition-colors">
              Graphs
            </Link>
            <Link href="/learn/trees" className="hover:text-cyan-300 transition-colors">
              Trees
            </Link>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-2 text-xs font-mono text-slate-400 border border-white/5 bg-white/[0.02] px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Saquib Sadiq</span>
            </div>
            <Link
              href="/get-started"
              className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all duration-300 hover:scale-105"
            >
              Launch App
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 text-center">
        {/* Creator & Version Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-medium mb-6 shadow-[0_0_15px_rgba(139,92,246,0.15)]"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Engineered by Mohammad Saquib Sadiq & Core Architecture Team</span>
        </motion.div>

        {/* Master Punchy Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1] mb-6"
        >
          Master Algorithms in{' '}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(139,92,246,0.3)]">
            High Definition.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Fluid visual physics, real-time memory pointer inspection, and step-by-step state machines. 
          Stop memorizing code — <span className="text-slate-200 font-medium">watch algorithms think.</span>
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link
            href="/get-started"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-full text-sm font-bold bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-[0_0_30px_rgba(139,92,246,0.45)] hover:shadow-[0_0_40px_rgba(6,182,212,0.6)] transition-all duration-300 hover:scale-105 group"
          >
            <span>Explore Visualizers</span>
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/learn/sorting-algorithms"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-full text-sm font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/10 backdrop-blur-md transition-all duration-300 hover:border-cyan-400/40"
          >
            <Play className="w-3.5 h-3.5 mr-2 text-cyan-400 fill-cyan-400" />
            <span>Interactive Demo</span>
          </Link>
        </motion.div>

        {/* Interactive Live Hero Simulation Canvas */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative max-w-4xl mx-auto rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_10px_50px_rgba(0,0,0,0.7)]"
        >
          {/* Top Bar of the Mini-IDE */}
          <div className="flex flex-wrap items-center justify-between pb-6 border-b border-white/10 gap-4">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono text-slate-400 ml-2">bubble_sort.canvas.ts</span>
            </div>

            <div className="flex items-center space-x-4 text-xs font-mono text-slate-400">
              <div className="flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Steps: <strong className="text-slate-200">{stepCount}</strong></span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Terminal className="w-3.5 h-3.5 text-violet-400" />
                <span>O(n²) Time</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={shuffleArray}
                disabled={isSorting}
                className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-mono text-slate-300 border border-white/10 transition-colors flex items-center space-x-1 disabled:opacity-50"
              >
                <Shuffle className="w-3 h-3" />
                <span>Shuffle</span>
              </button>
              <button
                onClick={runBubbleStep}
                disabled={isSorting}
                className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-xs font-mono font-semibold text-white shadow-[0_0_15px_rgba(139,92,246,0.4)] transition-all flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-white" />
                <span>{isSorting ? 'Sorting...' : 'Simulate'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Bar Chart Canvas */}
          <div className="h-48 sm:h-56 flex items-end justify-center gap-2 sm:gap-3.5 pt-8 pb-4">
            {array.map((value, idx) => {
              const isActive = activeIndices.includes(idx);
              const isSorted = sortedIndices.includes(idx);

              let barColor = 'bg-slate-700/60 border-slate-600/40';
              let glowEffect = '';

              if (isActive) {
                barColor = 'bg-gradient-to-t from-cyan-500 to-cyan-300 border-cyan-200';
                glowEffect = 'shadow-[0_0_20px_rgba(6,182,212,0.8)] scale-105';
              } else if (isSorted) {
                barColor = 'bg-gradient-to-t from-violet-600 to-fuchsia-400 border-violet-300';
                glowEffect = 'shadow-[0_0_15px_rgba(139,92,246,0.5)]';
              }

              return (
                <div key={idx} className="flex-1 flex flex-col items-center max-w-[48px] h-full justify-end">
                  <motion.div
                    layout
                    style={{ height: `${value}%` }}
                    className={`w-full rounded-t-md border transition-all duration-200 ${barColor} ${glowEffect}`}
                  />
                  <span className="text-[10px] font-mono text-slate-400 mt-2">{value}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/5 text-[11px] font-mono text-slate-400">
            <span className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
              <span>Active Pointers [i, j]</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_8px_#c084fc]" />
              <span>Sorted In-Place</span>
            </span>
            <span className="text-slate-500 hidden sm:inline">60 FPS Hardware Rendered</span>
          </div>
        </motion.div>

        {/* Live Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-16 text-left">
          <div className="p-5 rounded-xl bg-white/[0.02] border border-white/10 backdrop-blur-md">
            <div className="text-2xl font-extrabold text-cyan-400 font-mono">60 FPS</div>
            <div className="text-xs text-slate-400 mt-1">Frame Budget</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Fluid Framer Motion physics</div>
          </div>
          <div className="p-5 rounded-xl bg-white/[0.02] border border-white/10 backdrop-blur-md">
            <div className="text-2xl font-extrabold text-violet-400 font-mono">25+</div>
            <div className="text-xs text-slate-400 mt-1">Core Modules</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Sorting, graphs, trees & linear</div>
          </div>
          <div className="p-5 rounded-xl bg-white/[0.02] border border-white/10 backdrop-blur-md">
            <div className="text-2xl font-extrabold text-fuchsia-400 font-mono">0ms</div>
            <div className="text-xs text-slate-400 mt-1">Server Latency</div>
            <div className="text-[11px] text-slate-400 mt-0.5">100% client-side execution</div>
          </div>
          <div className="p-5 rounded-xl bg-white/[0.02] border border-white/10 backdrop-blur-md">
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">TypeScript</div>
            <div className="text-xs text-slate-400 mt-1">Type Bound</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Strict state models</div>
          </div>
        </div>

        {/* Feature Bento Grid */}
        <div className="max-w-6xl mx-auto mt-24 text-left">
          <div className="text-center mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">Engine Architecture</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2 text-white">Built for High-Level Algorithmic Intuition</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-violet-500/40 transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Sorting Visualizers</h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Explore 12+ sorting algorithms including Quick, Merge, Heap, TimSort, and Radix Sort with live swapping highlights and counter metrics.
              </p>
              <Link href="/learn/sorting-algorithms" className="text-xs font-mono text-cyan-400 flex items-center space-x-1 group-hover:underline">
                <span>Try Sorting Visualizer</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-cyan-500/40 transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GitBranch className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Graphs & Pathfinding</h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Simulate Breadth-First Search (BFS), Depth-First Search (DFS), and Dijkstra’s Shortest Path with interactive node topologies.
              </p>
              <Link href="/learn/graphs" className="text-xs font-mono text-cyan-400 flex items-center space-x-1 group-hover:underline">
                <span>Explore Graph Canvas</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-fuchsia-500/40 transition-all duration-300 hover:-translate-y-1 group">
              <div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Linear & Tree Structures</h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Animate Stacks, Queues, Linked Lists, and Binary Search Trees with In-order, Pre-order, and Post-order traversals in real-time.
              </p>
              <Link href="/learn/trees" className="text-xs font-mono text-cyan-400 flex items-center space-x-1 group-hover:underline">
                <span>View Tree Traversals</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Tech Stack Bar */}
        <div className="max-w-4xl mx-auto mt-24 pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-mono text-slate-400">
          <span className="text-slate-400 font-semibold">CORE ARCHITECTURE:</span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /><span>Next.js 14 App Router</span></span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-violet-400" /><span>React 18.3</span></span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-fuchsia-400" /><span>Framer Motion 11</span></span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /><span>TypeScript 5.9</span></span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /><span>Tailwind CSS</span></span>
        </div>
      </main>

      {/* Modern Gen-Z Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#07080E]/80 backdrop-blur-xl py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-sm text-slate-400">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center">
              <Code2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-white tracking-tight">AlgoLens</span>
            <span className="text-xs text-slate-400">&bull; Interactive DSA Engine</span>
          </div>

          <div className="text-center sm:text-right text-xs">
            <p className="text-slate-300 font-medium">
              Engineered by <span className="text-cyan-300 font-semibold">Mohammad Saquib Sadiq</span> & Core Team
            </p>
            <p className="text-slate-400 mt-1">
              Rohin Nandan &bull; Mohammad Saquib Sadiq &bull; Navneet Sugara &bull; Amit Kumar
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
