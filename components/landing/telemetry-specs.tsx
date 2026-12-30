'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Clock, MemoryStick, Activity } from 'lucide-react';

export function LiveTelemetrySpecs() {
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let lastTime = performance.now();
    let frameCount = 0;
    let animId: number;

    const tick = (now: number) => {
      frameCount++;
      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <section id="specs" className="relative z-10 border-t border-white/[0.06] py-20">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 220, damping: 26 }}
          className="mb-12"
        >
          <div className="text-[11px] font-mono text-slate-500 uppercase tracking-widest mb-3">
            <span>{"//"} 03 &#8212; UNDER THE HOOD</span>
          </div>
          <h2 className="font-serif text-3xl md:text-5xl text-white">
            Engineering specifications.
          </h2>
          <p className="text-slate-400 text-sm max-w-lg mt-2 font-light">
            Engineered from ground up with zero black boxes, deterministic step generators, and continuous 60 FPS transitions.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Cpu,
              label: 'Execution Runtime',
              value: 'Client In-Memory VM',
              detail: 'Algorithms execute as TypeScript generator state machines with pre-computed step arrays for instant scrubbing.',
              color: 'text-cyan-400',
            },
            {
              icon: Clock,
              label: 'Frame Budget',
              value: '16.6ms Target',
              detail: 'Spring-driven kinetic feedback (damping: 24, stiffness: 280) running synchronously with requestAnimationFrame.',
              color: 'text-amber-400',
            },
            {
              icon: MemoryStick,
              label: 'Memory Footprint',
              value: 'Deterministic Steps',
              detail: 'Pure data arrays transformed without DOM pollution. Micro-allocations recycled across execution loops.',
              color: 'text-violet-400',
            },
            {
              icon: Activity,
              label: 'Latency Profile',
              value: '< 0.5ms Yield Delay',
              detail: 'State badges and registers update atomically on every step yield. No round trips, no async stalls.',
              color: 'text-emerald-400',
            },
          ].map(spec => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.label}
                className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0E1017] p-5 h-full hover:border-cyan-500/30 transition-colors"
              >
                <Icon className={`w-5 h-5 ${spec.color} mb-4`} />
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">
                  {spec.label}
                </div>
                <div className="text-sm font-mono font-semibold text-white mb-2">
                  {spec.value}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  {spec.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#0E1017] p-3.5 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                ACTIVE BROWSER TELEMETRY
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs font-mono text-slate-400">
              <span>Display Refresh: <strong className="text-emerald-400">{fps} FPS</strong></span>
              <span>Audio Synthesis: <strong className="text-cyan-400">Web Audio API</strong></span>
              <span>Motion Engine: <strong className="text-violet-400">Spring Physics</strong></span>
            </div>
          </div>

          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-3">
            TECHNICAL STACK ARCHITECTURE
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'Next.js 14 App Router', color: 'text-white' },
              { name: 'React 18 Concurrent', color: 'text-cyan-400' },
              { name: 'TypeScript 5.9', color: 'text-sky-400' },
              { name: 'Framer Motion Spring Engine', color: 'text-violet-400' },
              { name: 'Tailwind CSS 3.4', color: 'text-cyan-300' },
              { name: 'Web Audio Synthesizer', color: 'text-amber-300' },
              { name: 'Instrument Serif', color: 'text-slate-300' },
              { name: 'JetBrains Mono', color: 'text-slate-300' },
              { name: 'Generator VMs', color: 'text-rose-400' },
              { name: 'Dual Visualizer Arena', color: 'text-emerald-400' },
            ].map(tech => (
              <span
                key={tech.name}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono ${tech.color} bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-colors cursor-default`}
              >
                {tech.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
