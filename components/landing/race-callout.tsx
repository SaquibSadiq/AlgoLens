'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Swords, ArrowRight } from 'lucide-react';

export function AlgorithmRaceCallout() {
  return (
    <section id="race" className="relative z-10 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
        <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0E1017] p-5 sm:p-8 md:p-12 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-400/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
                <Swords className="w-3.5 h-3.5" />
                NEW FEATURE: DUAL VISUALIZER ARENA
              </div>
              <h2 className="font-serif text-3xl md:text-5xl text-white leading-tight">
                Algorithm Race Mode.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 italic">
                  Side-by-side performance duels.
                </span>
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed font-light max-w-xl">
                Run QuickSort against MergeSort, or BFS against Dijkstra simultaneously on the exact same randomized dataset. Measure exact comparison counts, swap operations, memory footprint, and frame latency with zero drift.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/algorithm-race">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500 text-black font-mono font-bold text-sm hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(0,242,254,0.3)]"
                  >
                    Enter Dual Race Arena
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </Link>
                <span className="text-xs font-mono text-slate-500">
                  Live synchronized HUD included
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-white/[0.08] bg-[#08090C] p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between text-xs font-mono border-b border-white/[0.06] pb-2 text-slate-400">
                  <span>DUAL_ARENA_SYNC</span>
                  <span className="text-cyan-400 font-bold">100% REPRODUCIBLE</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 rounded-lg border border-cyan-500/20 bg-cyan-500/5">
                    <div className="text-[10px] font-mono text-slate-500">ALGORITHM A</div>
                    <div className="font-mono text-sm font-bold text-cyan-400">QuickSort</div>
                    <div className="text-xs font-mono text-slate-400 mt-2">1,248 comps</div>
                  </div>
                  <div className="p-3 rounded-lg border border-amber-500/20 bg-amber-500/5">
                    <div className="text-[10px] font-mono text-slate-500">ALGORITHM B</div>
                    <div className="font-mono text-sm font-bold text-amber-400">MergeSort</div>
                    <div className="text-xs font-mono text-slate-400 mt-2">1,080 comps</div>
                  </div>
                </div>
                <div className="text-[11px] font-mono text-slate-500 text-center pt-1">
                  Synchronized clock &#183; Split-screen audio sonification
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
