"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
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
  Swords,
} from "lucide-react";
import { NeumorphicNav } from "@/components/neumorphic-nav";
import { FluidBackground } from "@/components/fluid-background";
import { useAccent } from "@/lib/accent-theme";
import {
  fluidSpring,
  fluidCardVariants,
} from "@/lib/fluid-physics";

const MODULES = [
  {
    title: "Sorting Algorithms",
    desc: "Bubble, Quick, Merge, Heap, TimSort, and Radix Sort with live element swap mechanics.",
    href: "/learn/sorting-algorithms",
    icon: Zap,
    tag: "19+ Algorithms",
  },
  {
    title: "Searching Algorithms",
    desc: "Binary, Interpolation, Exponential, Fibonacci, and Sentinel searches with real-time pointer bounds.",
    href: "/learn/searching-algorithms",
    icon: Search,
    tag: "O(log n) Speed",
  },
  {
    title: "Algorithm Race Arena",
    desc: "Simultaneously execute two algorithms on identical datasets to clock live speed deltas.",
    href: "/algorithm-race",
    icon: Swords,
    tag: "Head-to-Head",
  },
  {
    title: "Stack (LIFO)",
    desc: "Inspect top pointers, push and pop frames, and overflow boundaries in memory.",
    href: "/learn/stack",
    icon: Layers,
    tag: "LIFO Register",
  },
  {
    title: "Queue (FIFO)",
    desc: "Front and rear enqueue and dequeue sliding pipeline with priority queue extensions.",
    href: "/learn/queue",
    icon: Database,
    tag: "FIFO Pipeline",
  },
  {
    title: "Linked Lists",
    desc: "Singly, doubly, and circular pointer address chains with real-time node traversal.",
    href: "/learn/linked-list",
    icon: GitBranch,
    tag: "Pointer Chains",
  },
  {
    title: "Trees & Traversals",
    desc: "Binary search trees, balancing operations, In-order, Pre-order & Post-order visitors.",
    href: "/learn/trees",
    icon: Cpu,
    tag: "Hierarchical",
  },
  {
    title: "Graph Topologies",
    desc: "Breadth-First Search, Depth-First Search, Dijkstra shortest path and topological orderings.",
    href: "/learn/graphs",
    icon: Grid,
    tag: "Pathfinding",
  },
  {
    title: "Recursion Stack",
    desc: "Call stack visualizer, activation frames, call depths, and base-case unwinding.",
    href: "/learn/recursion",
    icon: Repeat,
    tag: "Call Stack",
  },
  {
    title: "Dynamic Programming",
    desc: "Tabulation and memoization state matrix grids with optimal substructure tracing.",
    href: "/learn/dynamic-programming",
    icon: Sparkles,
    tag: "State Matrices",
  },
];

export default function GetStarted() {
  const { accentInfo } = useAccent();

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-x-hidden transition-colors duration-300">
      {/* Ambient Fluid Background */}
      <FluidBackground />

      {/* Navigation Header */}
      <NeumorphicNav backHref="/" backLabel="Home" />

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pt-8 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={fluidSpring}
          className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full neu-pill text-xs font-semibold mb-6 border border-white/40 dark:border-white/5"
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} />
          <span>Tactile Neumorphic DSA Suite</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...fluidSpring, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-4 text-foreground"
        >
          Select an{' '}
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: `linear-gradient(135deg, ${accentInfo.hex}, #a855f7)`,
            }}
          >
            Algorithm Domain
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...fluidSpring, delay: 0.2 }}
          className="text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto mb-12"
        >
          Every simulation is powered by tactile neumorphism, client-side spring physics, and real-time state introspection.
        </motion.p>

        {/* Bento Grid of Modules */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...fluidSpring, delay: 0.25 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left"
        >
          {MODULES.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link key={index} href={item.href}>
                <motion.div
                  variants={fluidCardVariants}
                  initial="idle"
                  whileHover="hover"
                  whileTap={{ scale: 0.98 }}
                  className="h-full p-5 sm:p-6 rounded-3xl neu-card border border-white/40 dark:border-white/5 flex flex-col justify-between group transition-all duration-300"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
                        style={{ color: accentInfo.hex }}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-xl neu-inset-sm font-semibold text-muted-foreground">
                        {item.tag}
                      </span>
                    </div>

                    <h3
                      className="text-lg font-bold text-foreground mb-2 group-hover:translate-x-0.5 transition-transform"
                    >
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div
                    className="mt-6 pt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-xs font-mono font-bold"
                    style={{ color: accentInfo.hex }}
                  >
                    <span>Launch Module</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-black/5 dark:border-white/5 neu-convex py-8 px-6 text-center text-xs text-muted-foreground font-mono">
        AlgoLens Neumorphism &bull; Authored & Maintained by <span className="font-bold text-foreground">Mohammed Saquib Sadiq</span> &bull; Fluid Spring Physics
      </footer>
    </div>
  );
}
