"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Code2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  GitBranch,
  Layers,
  Search,
  Database,
  Cpu,
  Repeat,
  Grid,
  Zap,
} from "lucide-react";

const MODULES = [
  {
    title: "Sorting Algorithms",
    desc: "Bubble, Quick, Merge, Heap, TimSort with live swap counters",
    href: "/learn/sorting-algorithms",
    icon: Zap,
    gradient: "from-violet-600 to-indigo-600",
    borderGlow: "hover:border-violet-500/50 hover:shadow-[0_0_25px_rgba(139,92,246,0.35)]",
    tag: "12+ Algorithms",
  },
  {
    title: "Searching Algorithms",
    desc: "Binary search, interpolation, exponential & sentinel lookups",
    href: "/learn/searching-algorithms",
    icon: Search,
    gradient: "from-cyan-600 to-blue-600",
    borderGlow: "hover:border-cyan-500/50 hover:shadow-[0_0_25px_rgba(6,182,212,0.35)]",
    tag: "O(log n) Speed",
  },
  {
    title: "Stack (LIFO)",
    desc: "Inspect top pointers, push & pop frames in memory",
    href: "/learn/stack",
    icon: Layers,
    gradient: "from-fuchsia-600 to-pink-600",
    borderGlow: "hover:border-fuchsia-500/50 hover:shadow-[0_0_25px_rgba(217,70,239,0.35)]",
    tag: "LIFO Memory",
  },
  {
    title: "Queue (FIFO)",
    desc: "Front and rear enqueue/dequeue sliding pipeline",
    href: "/learn/queue",
    icon: Database,
    gradient: "from-emerald-600 to-teal-600",
    borderGlow: "hover:border-emerald-500/50 hover:shadow-[0_0_25px_rgba(16,185,129,0.35)]",
    tag: "FIFO Pipeline",
  },
  {
    title: "Linked Lists",
    desc: "Singly and doubly linked pointer address chains",
    href: "/learn/linked-list",
    icon: GitBranch,
    gradient: "from-amber-600 to-orange-600",
    borderGlow: "hover:border-amber-500/50 hover:shadow-[0_0_25px_rgba(245,158,11,0.35)]",
    tag: "Dynamic Nodes",
  },
  {
    title: "Trees & Traversals",
    desc: "BST insertions, balancing, In-order, Pre-order & Post-order",
    href: "/learn/trees",
    icon: Cpu,
    gradient: "from-violet-600 to-purple-600",
    borderGlow: "hover:border-violet-500/50 hover:shadow-[0_0_25px_rgba(139,92,246,0.35)]",
    tag: "Hierarchical",
  },
  {
    title: "Graph Topologies",
    desc: "BFS traversal, DFS cycle detection, Dijkstra shortest path",
    href: "/learn/graphs",
    icon: Grid,
    gradient: "from-cyan-600 to-teal-600",
    borderGlow: "hover:border-cyan-500/50 hover:shadow-[0_0_25px_rgba(6,182,212,0.35)]",
    tag: "Pathfinding",
  },
  {
    title: "Recursion Stack",
    desc: "Call stack visualizer, activation frames & base-case returns",
    href: "/learn/recursion",
    icon: Repeat,
    gradient: "from-rose-600 to-red-600",
    borderGlow: "hover:border-rose-500/50 hover:shadow-[0_0_25px_rgba(244,63,94,0.35)]",
    tag: "Call Stack",
  },
  {
    title: "Dynamic Programming",
    desc: "Tabulation and memoization state matrix grids",
    href: "/learn/dynamic-programming",
    icon: Sparkles,
    gradient: "from-indigo-600 to-cyan-600",
    borderGlow: "hover:border-indigo-500/50 hover:shadow-[0_0_25px_rgba(99,102,241,0.35)]",
    tag: "Optimal Substructure",
  },
];

export default function GetStarted() {
  return (
    <div className="relative min-h-screen bg-[#07080E] text-[#F3F4F6] font-sans overflow-x-hidden selection:bg-violet-500/30 selection:text-cyan-300">
      {/* Dynamic Ambient Background Mesh */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-[150px]" />
        <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-indigo-600/15 rounded-full blur-[160px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Top Header */}
      <header className="relative z-50 max-w-7xl mx-auto px-6 pt-6">
        <nav className="flex items-center justify-between px-6 py-3.5 rounded-full bg-white/[0.03] backdrop-blur-xl border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
          <Link href="/" className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors text-xs font-mono">
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center">
              <Code2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-white">AlgoLens</span>
          </div>

          <div className="text-xs font-mono text-slate-400 hidden sm:block">
            <span>Rebranded by <strong className="text-cyan-300">Mohammad Saquib Sadiq</strong></span>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-medium mb-6"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Interactive Visualization Suite</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-4"
        >
          Select an <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">Algorithm Domain</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mb-12"
        >
          Every simulation is powered by client-side physics, custom step playback controls, and real-time state introspection.
        </motion.p>

        {/* Bento Grid of Modules */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-left"
        >
          {MODULES.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link key={index} href={item.href}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className={`h-full p-6 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-xl transition-all duration-300 flex flex-col justify-between ${item.borderGlow} group`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${item.gradient} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10">
                        {item.tag}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-1.5 group-hover:text-cyan-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-cyan-400">
                    <span>Launch Visualizer</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#07080E]/80 backdrop-blur-xl py-8 px-6 text-center text-xs text-slate-400 font-mono">
        AlgoLens &bull; Engineered by <span className="text-cyan-300 font-semibold">Mohammad Saquib Sadiq</span> &bull; 60 FPS Visual Execution
      </footer>
    </div>
  );
}
