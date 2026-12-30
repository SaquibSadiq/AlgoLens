'use client';

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Sparkles,
  Play,
  RotateCcw,
  Shuffle,
  Zap,
  ArrowRight,
  Code2,
  Terminal,
  Activity,
  CheckCircle2,
  Swords,
  Search,
} from 'lucide-react';
import { NeumorphicNav } from '@/components/neumorphic-nav';
import { FluidBackground } from '@/components/fluid-background';
import { useAccent } from '@/lib/accent-theme';
import {
  fluidSpring,
  snappyFluidSpring,
  fluidCardVariants,
  fluidBarAnimation,
} from '@/lib/fluid-physics';

// Vibrant harmonic gradient palette for visualizer bars
const BAR_COLORS = [
  '#38BDF8', // Sky Blue
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#F43F5E', // Rose
  '#F97316', // Orange
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#06B6D4', // Cyan
  '#3B82F6', // Blue
];

const INITIAL_ARRAY = [42, 78, 25, 90, 56, 33, 84, 18, 62, 49];

export default function Home() {
  const { accentInfo } = useAccent();

  // Interactive mini-visualizer state for Hero section
  const [array, setArray] = useState<number[]>(INITIAL_ARRAY);
  const [activeIndices, setActiveIndices] = useState<number[]>([]);
  const [sortedIndices, setSortedIndices] = useState<number[]>([]);
  const [isSorting, setIsSorting] = useState<boolean>(false);
  const [stepCount, setStepCount] = useState<number>(0);

  const initialArrayRef = useRef<number[]>([...INITIAL_ARRAY]);
  const abortSortRef = useRef<boolean>(false);

  const resetSimulation = () => {
    abortSortRef.current = true;
    setIsSorting(false);
    setArray([...initialArrayRef.current]);
    setActiveIndices([]);
    setSortedIndices([]);
    setStepCount(0);
  };

  const shuffleArray = () => {
    if (isSorting) {
      resetSimulation();
    }
    const newArr = Array.from({ length: 10 }, () => Math.floor(Math.random() * 80) + 15);
    initialArrayRef.current = [...newArr];
    setArray(newArr);
    setActiveIndices([]);
    setSortedIndices([]);
    setStepCount(0);
  };

  const runBubbleStep = async () => {
    if (isSorting) {
      // If simulate is clicked while sorting or in progress, reset the process that it started
      resetSimulation();
      return;
    }

    abortSortRef.current = false;
    setIsSorting(true);
    const arr = [...array];
    let steps = 0;

    for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (abortSortRef.current) return;

        setActiveIndices([j, j + 1]);
        steps++;
        setStepCount(steps);
        await new Promise((r) => setTimeout(r, 180));

        if (abortSortRef.current) return;

        if (arr[j] > arr[j + 1]) {
          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          setArray([...arr]);
          await new Promise((r) => setTimeout(r, 180));
        }

        if (abortSortRef.current) return;
      }
      setSortedIndices((prev) => [...prev, arr.length - 1 - i]);
    }

    if (!abortSortRef.current) {
      setSortedIndices(Array.from({ length: 10 }, (_, i) => i));
      setActiveIndices([]);
      setIsSorting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-x-hidden transition-colors duration-300">
      {/* Dynamic Ambient Fluid Mesh */}
      <FluidBackground />

      {/* Neumorphic Navigation Header */}
      <NeumorphicNav />

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-24 text-center">
        {/* Creator & Version Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={fluidSpring}
          className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full neu-pill text-xs font-semibold mb-6 border border-white/40 dark:border-white/5"
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} />
          <span>Interactive Neumorphic DSA Platform</span>
          <span
            className="w-2 h-2 rounded-full animate-ping"
            style={{ backgroundColor: accentInfo.hex }}
          />
        </motion.div>

        {/* Master Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...fluidSpring, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1] mb-6 text-foreground"
        >
          Master Algorithms in{' '}
          <span
            className="bg-clip-text text-transparent transition-all duration-500"
            style={{ backgroundImage: accentInfo.gradientClass.includes("gradient") ? undefined : `linear-gradient(135deg, ${accentInfo.hex}, #a855f7)` }}
          >
            Tactile Motion.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...fluidSpring, delay: 0.2 }}
          className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed font-normal"
        >
          Fluid spring mechanics, extruded soft-shadow surfaces, and step-by-step memory pointer inspection.
          Stop memorizing code — <span className="font-semibold text-foreground">watch algorithms feel physical.</span>
        </motion.p>

        {/* Call-to-Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...fluidSpring, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link
            href="/get-started"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-2xl text-sm font-bold neu-button-accent group"
          >
            <span>Launch Visualizer Labs</span>
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1.5 transition-transform duration-300" />
          </Link>

          <Link
            href="/algorithm-race"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-2xl text-sm font-semibold neu-button text-foreground hover:text-foreground group"
          >
            <Swords className="w-4 h-4 mr-2" style={{ color: accentInfo.hex }} />
            <span>Algorithm Race Arena</span>
          </Link>
        </motion.div>

        {/* Interactive Live Hero Simulation Canvas */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...fluidSpring, delay: 0.35 }}
          className="relative max-w-4xl mx-auto rounded-3xl neu-card-elevated p-4 sm:p-8 border border-white/40 dark:border-white/5"
        >
          {/* Top Bar of the Neumorphic Canvas */}
          <div className="flex flex-wrap items-center justify-between pb-6 border-b border-black/5 dark:border-white/10 gap-3 sm:gap-4">
            <div className="flex items-center space-x-2">
              <span className="w-3.5 h-3.5 rounded-full neu-inset flex items-center justify-center bg-rose-500/80 shadow-inner" />
              <span className="w-3.5 h-3.5 rounded-full neu-inset flex items-center justify-center bg-amber-500/80 shadow-inner" />
              <span className="w-3.5 h-3.5 rounded-full neu-inset flex items-center justify-center bg-emerald-500/80 shadow-inner" />
              <span className="text-xs font-mono text-muted-foreground ml-2 font-medium">bubble_sort.fluid.ts</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs font-mono text-muted-foreground">
              <div className="flex items-center space-x-1.5 px-3 py-1 rounded-xl neu-inset-sm">
                <Activity className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} />
                <span>Steps: <strong className="text-foreground">{stepCount}</strong></span>
              </div>
              <div className="flex items-center space-x-1.5 px-3 py-1 rounded-xl neu-inset-sm">
                <Terminal className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} />
                <span>O(n²) Time</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <motion.button
                type="button"
                onClick={shuffleArray}
                disabled={isSorting}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={snappyFluidSpring}
                className="px-3 sm:px-3.5 py-1.5 rounded-xl neu-button text-xs font-mono font-medium text-foreground transition-colors flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Shuffle className="w-3 h-3" />
                <span>Shuffle</span>
              </motion.button>
              <motion.button
                type="button"
                onClick={runBubbleStep}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={snappyFluidSpring}
                className={`px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-mono font-bold text-white transition-all flex items-center space-x-1.5 ${
                  isSorting || sortedIndices.length === array.length
                    ? 'neu-button bg-rose-500 hover:bg-rose-600 shadow-md shadow-rose-500/20'
                    : 'neu-button-accent'
                }`}
              >
                {isSorting || sortedIndices.length === array.length ? (
                  <>
                    <RotateCcw className="w-3 h-3 text-white" />
                    <span>Reset</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-white" />
                    <span>Simulate</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {/* Interactive Bar Chart Canvas with Fluid Squish Physics */}
          <div className="h-48 sm:h-56 flex items-end justify-center gap-1.5 sm:gap-3.5 pt-8 pb-4 neu-inset rounded-2xl my-6 p-2 sm:p-4 overflow-x-auto">
            {array.map((value, idx) => {
              const isActive = activeIndices.includes(idx);
              const isSorted = sortedIndices.includes(idx);
              const defaultColor = BAR_COLORS[idx % BAR_COLORS.length];

              const barColor = isActive
                ? accentInfo.hex
                : isSorted
                ? '#10B981'
                : defaultColor;

              const barShadow = isActive
                ? `0 0 22px ${accentInfo.hex}`
                : isSorted
                ? '0 0 16px rgba(16, 185, 129, 0.45)'
                : `0 4px 14px ${defaultColor}40`;

              return (
                <div key={idx} className="flex-1 flex flex-col items-center max-w-[48px] h-full justify-end">
                  <motion.div
                    layout
                    style={{
                      height: `${value}%`,
                      backgroundColor: barColor,
                      boxShadow: barShadow,
                    }}
                    animate={fluidBarAnimation(isActive, isSorted)}
                    className="w-full rounded-t-xl transition-all duration-200"
                  />
                  <span
                    className="text-[10px] font-mono font-bold mt-2 transition-colors duration-200"
                    style={{
                      color: isActive ? accentInfo.hex : isSorted ? '#10B981' : defaultColor,
                    }}
                  >
                    {value}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] font-mono text-muted-foreground">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full ring-2 ring-background" style={{ backgroundColor: accentInfo.hex }} />
              <span>Active Fluid Pointers [i, j]</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
              <span>Sorted In-Place</span>
            </span>
            <span className="hidden sm:inline font-semibold">Hydrodynamic Spring Physics</span>
          </div>
        </motion.div>

        {/* Live Metrics Neumorphic Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-16 text-left">
          <motion.div
            variants={fluidCardVariants}
            initial="idle"
            whileHover="hover"
            className="p-5 rounded-2xl neu-card border border-white/40 dark:border-white/5"
          >
            <div className="text-2xl font-black font-mono" style={{ color: accentInfo.hex }}>Fluid FPS</div>
            <div className="text-xs font-semibold text-foreground mt-1">Physics Engine</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Viscous springs & squish physics</div>
          </motion.div>

          <motion.div
            variants={fluidCardVariants}
            initial="idle"
            whileHover="hover"
            className="p-5 rounded-2xl neu-card border border-white/40 dark:border-white/5"
          >
            <div className="text-2xl font-black font-mono text-emerald-500">25+</div>
            <div className="text-xs font-semibold text-foreground mt-1">Interactive Labs</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Sorting, graphs, trees, linear</div>
          </motion.div>

          <motion.div
            variants={fluidCardVariants}
            initial="idle"
            whileHover="hover"
            className="p-5 rounded-2xl neu-card border border-white/40 dark:border-white/5"
          >
            <div className="text-2xl font-black font-mono text-amber-500">Dual Mode</div>
            <div className="text-xs font-semibold text-foreground mt-1">Light & Dark</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Crisp Neumorphic extrusion</div>
          </motion.div>

          <motion.div
            variants={fluidCardVariants}
            initial="idle"
            whileHover="hover"
            className="p-5 rounded-2xl neu-card border border-white/40 dark:border-white/5"
          >
            <div className="text-2xl font-black font-mono text-rose-500">4 Accents</div>
            <div className="text-xs font-semibold text-foreground mt-1">Paint Palette</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Blue, Red, Yellow, Green</div>
          </motion.div>
        </div>

        {/* Feature Bento Grid */}
        <div className="max-w-6xl mx-auto mt-24 text-left">
          <div className="text-center mb-12">
            <span className="text-xs font-mono uppercase tracking-wider font-bold" style={{ color: accentInfo.hex }}>
              NEUMORPHIC LAB ARCHITECTURE
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2 text-foreground">
              Built for Deep Algorithmic Intuition
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              variants={fluidCardVariants}
              initial="idle"
              whileHover="hover"
              className="p-6 rounded-3xl neu-card border border-white/40 dark:border-white/5 flex flex-col justify-between group"
            >
              <div>
                <div
                  className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300"
                  style={{ color: accentInfo.hex }}
                >
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Sorting Visualizers</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  Explore 12+ sorting algorithms with live element swaps, comparison counters, and hydrodynamic spring animations.
                </p>
              </div>
              <Link
                href="/learn/sorting-algorithms"
                className="text-xs font-mono font-bold flex items-center space-x-1 group-hover:translate-x-1 transition-transform"
                style={{ color: accentInfo.hex }}
              >
                <span>Try Sorting Visualizer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

            <motion.div
              variants={fluidCardVariants}
              initial="idle"
              whileHover="hover"
              className="p-6 rounded-3xl neu-card border border-white/40 dark:border-white/5 flex flex-col justify-between group"
            >
              <div>
                <div
                  className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300"
                  style={{ color: accentInfo.hex }}
                >
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Searching Algorithms</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  Step through Binary, Interpolation, Exponential, Fibonacci, and Sentinel searches with real-time pointer bounds.
                </p>
              </div>
              <Link
                href="/learn/searching-algorithms"
                className="text-xs font-mono font-bold flex items-center space-x-1 group-hover:translate-x-1 transition-transform"
                style={{ color: accentInfo.hex }}
              >
                <span>Try Searching Visualizer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

            <motion.div
              variants={fluidCardVariants}
              initial="idle"
              whileHover="hover"
              className="p-6 rounded-3xl neu-card border border-white/40 dark:border-white/5 flex flex-col justify-between group"
            >
              <div>
                <div
                  className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300"
                  style={{ color: accentInfo.hex }}
                >
                  <Swords className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Algorithm Race Arena</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  Pit two algorithms head-to-head on identical datasets. Compare operations, memory footprints, and execution clocks.
                </p>
              </div>
              <Link
                href="/algorithm-race"
                className="text-xs font-mono font-bold flex items-center space-x-1 group-hover:translate-x-1 transition-transform"
                style={{ color: accentInfo.hex }}
              >
                <span>Enter Race Arena</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Tech Stack Bar */}
        <div className="max-w-4xl mx-auto mt-20 pt-8 border-t border-black/5 dark:border-white/5 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-mono text-muted-foreground">
          <span className="font-bold text-foreground">NEUMORPHIC CORE:</span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} /><span>Light & Dark Extrusion</span></span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} /><span>4 Secondary Accents</span></span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} /><span>Fluid Springs</span></span>
          <span className="flex items-center space-x-1.5"><CheckCircle2 className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} /><span>Next.js 14 App Router</span></span>
        </div>
      </main>

      {/* Neumorphic Footer */}
      <footer className="relative z-10 border-t border-black/5 dark:border-white/5 neu-convex py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 rounded-xl neu-inset flex items-center justify-center">
              <Code2 className="w-4 h-4" style={{ color: accentInfo.hex }} />
            </div>
            <span className="font-bold text-foreground tracking-tight">AlgoLens</span>
            <span className="text-xs text-muted-foreground">&bull; Neumorphic Visualizer Suite</span>
          </div>

          <div className="text-center sm:text-right text-xs">
            <p className="font-medium text-foreground">
              Authored & Maintained by <span className="font-bold" style={{ color: accentInfo.hex }}>Mohammed Saquib Sadiq</span>
            </p>
            <p className="text-muted-foreground mt-1">
              AlgoLens Interactive Neumorphic DSA Platform &bull; All Rights Reserved
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
