'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Binary, Layers, SkipForward, RotateCcw } from 'lucide-react';
import { audioSynth } from '@/lib/sound';

interface StackFrame {
  id: string;
  name: string;
  args: Record<string, number | string>;
  locals: Record<string, number | string>;
  depth: number;
  state: 'active' | 'waiting' | 'resolved';
}

export function InteractivePlaygroundSandbox() {
  const [activeTab, setActiveTab] = useState<'pointer' | 'recursion'>('pointer');

  // Pointer Array State
  const [pArray, setPArray] = useState<number[]>([12, 24, 37, 45, 59, 72, 88, 96]);
  const [leftPtr, setLeftPtr] = useState<number>(0);
  const [rightPtr, setRightPtr] = useState<number>(7);
  const [targetSum, setTargetSum] = useState<number>(109);
  const [statusMsg, setStatusMsg] = useState<string>('Target sum initialized. Evaluating pointers.');
  const [isMatchFound, setIsMatchFound] = useState<boolean>(false);
  const [stepCount, setStepCount] = useState<number>(0);

  const applyPreset = (type: 'sorted' | 'random' | 'twins') => {
    audioSynth.click(650, 0.03);
    if (type === 'sorted') {
      const arr = [10, 22, 35, 48, 60, 75, 89, 99];
      setPArray(arr);
      setLeftPtr(0);
      setRightPtr(7);
      setTargetSum(arr[2] + arr[5]);
      setIsMatchFound(false);
      setStepCount(0);
      setStatusMsg('Preset loaded: Ascending sorted range.');
    } else if (type === 'random') {
      const arr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 85) + 10).sort((a, b) => a - b);
      setPArray(arr);
      setLeftPtr(0);
      setRightPtr(7);
      const randomTarget = arr[Math.floor(Math.random() * 4)] + arr[4 + Math.floor(Math.random() * 4)];
      setTargetSum(randomTarget);
      setIsMatchFound(false);
      setStepCount(0);
      setStatusMsg('Generated monotonic dataset.');
    } else {
      const arr = [15, 25, 40, 50, 65, 75, 90, 110];
      setPArray(arr);
      setLeftPtr(0);
      setRightPtr(7);
      setTargetSum(115);
      setIsMatchFound(false);
      setStepCount(0);
      setStatusMsg('Preset loaded: Target 115.');
    }
  };

  const stepTwoPointer = () => {
    if (isMatchFound || leftPtr >= rightPtr) return;
    audioSynth.click(800, 0.02);
    setStepCount(c => c + 1);

    const currentSum = pArray[leftPtr] + pArray[rightPtr];
    if (currentSum === targetSum) {
      setIsMatchFound(true);
      setStatusMsg(`MATCH FOUND: A[${leftPtr}] + A[${rightPtr}] = ${pArray[leftPtr]} + ${pArray[rightPtr]} = ${targetSum}`);
      audioSynth.note(880, 0.15);
    } else if (currentSum < targetSum) {
      setStatusMsg(`Sum ${currentSum} < Target ${targetSum}. Advancing left pointer L -> ${leftPtr + 1}`);
      setLeftPtr(l => l + 1);
      audioSynth.note(440, 0.04);
    } else {
      setStatusMsg(`Sum ${currentSum} > Target ${targetSum}. Decrementing right pointer R -> ${rightPtr - 1}`);
      setRightPtr(r => r - 1);
      audioSynth.note(380, 0.04);
    }
  };

  const resetTwoPointer = () => {
    audioSynth.click(550, 0.03);
    setLeftPtr(0);
    setRightPtr(pArray.length - 1);
    setIsMatchFound(false);
    setStepCount(0);
    setStatusMsg('Pointers reset to initial boundaries.');
  };

  // Recursion Stack State
  const [recDepth, setRecDepth] = useState<number>(3);
  const [callStack, setCallStack] = useState<StackFrame[]>([
    { id: 'f-1', name: 'fib(3)', args: { n: 3 }, locals: { state: 'eval_left' }, depth: 0, state: 'active' },
    { id: 'f-2', name: 'fib(2)', args: { n: 2 }, locals: { state: 'eval_left' }, depth: 1, state: 'active' },
    { id: 'f-3', name: 'fib(1)', args: { n: 1 }, locals: { return_val: 1 }, depth: 2, state: 'resolved' },
  ]);

  const stepRecursion = () => {
    audioSynth.click(720, 0.03);
    if (recDepth < 5) {
      setRecDepth(d => d + 1);
      setCallStack(prev => [
        {
          id: `f-${Date.now()}`,
          name: `fib(${Math.max(0, 4 - prev.length)})`,
          args: { n: Math.max(0, 4 - prev.length) },
          locals: { mem_slot: `0x${(0x4000 + prev.length * 16).toString(16).toUpperCase()}` },
          depth: prev.length,
          state: 'active',
        },
        ...prev,
      ]);
    } else {
      setRecDepth(2);
      setCallStack([
        { id: 'f-1', name: 'fib(3)', args: { n: 3 }, locals: { state: 'eval_left' }, depth: 0, state: 'active' },
        { id: 'f-2', name: 'fib(2)', args: { n: 2 }, locals: { state: 'eval_left' }, depth: 1, state: 'active' },
        { id: 'f-3', name: 'fib(1)', args: { n: 1 }, locals: { return_val: 1 }, depth: 2, state: 'resolved' },
      ]);
    }
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-6 lg:p-8 overflow-hidden shadow-2xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/[0.06]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 font-semibold">
              Interactive Hardware Sandbox
            </span>
          </div>
          <h3 className="font-serif text-2xl md:text-3xl text-white">
            Pointer Engine &amp; Call Stack Simulation
          </h3>
          <p className="text-xs text-slate-400 font-light mt-1">
            Test pointer divergence, memory bounds checking, and activation frame push/pop physics in real time.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl border border-white/[0.08] bg-[#0E1017] p-1 text-xs font-mono gap-1">
          <button
            type="button"
            onClick={() => {
              audioSynth.click(650, 0.02);
              setActiveTab('pointer');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'pointer'
                ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            Pointer Array Engine
          </button>
          <button
            type="button"
            onClick={() => {
              audioSynth.click(650, 0.02);
              setActiveTab('recursion');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'recursion'
                ? 'bg-violet-500/15 border border-violet-500/30 text-violet-400 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Recursion Call Stack
          </button>
        </div>
      </div>

      {activeTab === 'pointer' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="pt-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0E1017] p-3.5 rounded-xl border border-white/[0.06]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">PRESETS:</span>
              {(['sorted', 'random', 'twins'] as const).map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="px-2.5 py-1 rounded bg-white/[0.04] hover:bg-white/[0.08] text-[11px] font-mono text-slate-300 capitalize border border-white/[0.06] transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-500">TARGET:</span>
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                {targetSum}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={stepTwoPointer}
                disabled={isMatchFound || leftPtr >= rightPtr}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 text-black text-xs font-mono font-semibold hover:bg-cyan-400 transition-colors disabled:opacity-40"
              >
                <SkipForward className="w-3.5 h-3.5" />
                EXECUTE STEP
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={resetTwoPointer}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 text-xs font-mono hover:bg-white/[0.08] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                RESET
              </motion.button>
            </div>
          </div>

          <div className="relative py-10 px-2 sm:px-4 bg-[#08090C] rounded-xl border border-white/[0.06] overflow-x-auto">
            <div className="grid grid-cols-8 gap-2 md:gap-4 max-w-3xl mx-auto min-w-[300px]">
              {pArray.map((val, idx) => {
                const isL = leftPtr === idx;
                const isR = rightPtr === idx;
                const isCandidate = isL || isR;

                return (
                  <div key={idx} className="flex flex-col items-center relative">
                    <AnimatePresence>
                      {isCandidate && (
                        <motion.div
                          initial={{ y: -12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -8, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 350, damping: 24 }}
                          className={`absolute -top-8 px-2 py-0.5 rounded text-[10px] font-mono font-bold shadow-md z-10 ${
                            isMatchFound
                              ? 'bg-emerald-400 text-black'
                              : isL
                              ? 'bg-cyan-400 text-black shadow-[0_0_8px_rgba(0,242,254,0.6)]'
                              : 'bg-amber-400 text-black shadow-[0_0_8px_rgba(245,158,11,0.6)]'
                          }`}
                        >
                          {isL && isR ? 'L & R' : isL ? 'PTR_L' : 'PTR_R'}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.div
                      animate={{
                        scale: isCandidate ? 1.05 : 1,
                        borderColor: isMatchFound && isCandidate
                          ? 'rgba(16,185,129,0.8)'
                          : isL
                          ? 'rgba(0,242,254,0.8)'
                          : isR
                          ? 'rgba(245,158,11,0.8)'
                          : 'rgba(255,255,255,0.08)',
                        backgroundColor: isMatchFound && isCandidate
                          ? 'rgba(16,185,129,0.15)'
                          : isL
                          ? 'rgba(0,242,254,0.12)'
                          : isR
                          ? 'rgba(245,158,11,0.12)'
                          : 'rgba(255,255,255,0.02)',
                      }}
                      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                      className="w-full aspect-square flex flex-col items-center justify-center rounded-xl border text-base md:text-xl font-mono font-bold text-white relative shadow-sm"
                    >
                      {val}
                    </motion.div>

                    <div className="text-[10px] font-mono text-slate-500 mt-2">
                      [{idx}]
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-3.5 rounded-xl border border-white/[0.06] bg-[#0E1017]">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">REGISTER DUMP</div>
              <div className="space-y-1 text-slate-300">
                <div>REG_0 (PTR_L): <span className="text-cyan-400 font-bold">{leftPtr}</span> [val: {pArray[leftPtr]}]</div>
                <div>REG_1 (PTR_R): <span className="text-amber-400 font-bold">{rightPtr}</span> [val: {pArray[rightPtr]}]</div>
                <div>ACC_SUM: <span className="text-white font-bold">{pArray[leftPtr] + pArray[rightPtr]}</span></div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-white/[0.06] bg-[#0E1017]">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">EXECUTION INSTRUCTION</div>
              <div className="text-cyan-300 font-mono text-[11px] leading-relaxed">
                {isMatchFound ? (
                  <span className="text-emerald-400 font-bold">HALT: Target condition satisfied (O(n) time).</span>
                ) : (
                  <span>
                    CMP ACC_SUM, TARGET<br />
                    {pArray[leftPtr] + pArray[rightPtr] < targetSum
                      ? 'JL ADVANCE_LEFT ; Increment left pointer'
                      : 'JG RETREAT_RIGHT ; Decrement right pointer'}
                  </span>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-white/[0.06] bg-[#0E1017]">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">TELEMETRY</div>
              <div className="space-y-1 text-slate-400">
                <div>Step Count: <span className="text-white font-semibold">{stepCount}</span></div>
                <div>State: <span className={isMatchFound ? 'text-emerald-400 font-bold' : 'text-cyan-400'}>{isMatchFound ? 'RESOLVED' : 'RUNNING'}</span></div>
                <div className="text-slate-500 text-[10px] truncate">{statusMsg}</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'recursion' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="pt-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0E1017] p-3.5 rounded-xl border border-white/[0.06]">
            <div className="text-xs font-mono text-slate-400">
              Stack Allocation Model: <span className="text-violet-400 font-semibold">LIFO Activation Records</span>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={stepRecursion}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500 text-white text-xs font-mono font-semibold hover:bg-violet-400 transition-colors shadow-sm"
              >
                <Layers className="w-3.5 h-3.5" />
                PUSH / POP FRAME
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-2.5">
              <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider flex items-center justify-between">
                <span>VIRTUAL MEMORY STACK</span>
                <span className="text-violet-400 font-semibold">Depth: {callStack.length}</span>
              </div>

              <div className="space-y-2 p-3 bg-[#08090C] rounded-xl border border-white/[0.06] min-h-[220px]">
                <AnimatePresence>
                  {callStack.map((frame, idx) => (
                    <motion.div
                      key={frame.id}
                      initial={{ scale: 0.9, opacity: 0, y: -10 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.9, opacity: 0, y: 10 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 25 }}
                      className={`p-2.5 sm:p-3 rounded-lg border text-xs font-mono flex flex-wrap items-center justify-between gap-2 ${
                        idx === 0
                          ? 'border-violet-500/50 bg-violet-500/10 shadow-[0_0_12px_rgba(139,92,246,0.2)]'
                          : 'border-white/[0.06] bg-[#0E1017]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-slate-500 font-mono">
                          0x{(0x7FFE00 + idx * 32).toString(16).toUpperCase()}
                        </span>
                        <div>
                          <div className="font-bold text-white flex items-center gap-2">
                            {frame.name}
                            {idx === 0 && (
                              <span className="text-[9px] bg-violet-500/20 text-violet-300 px-1.5 py-0.2 rounded border border-violet-500/40">
                                TOP OF STACK
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            args: {JSON.stringify(frame.args)} | {JSON.stringify(frame.locals)}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase ${
                          frame.state === 'resolved'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {frame.state}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <div className="lg:col-span-6 p-4 rounded-xl border border-white/[0.06] bg-[#08090C] flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-2">
                  CALL GRAPH INSIGHTS
                </div>
                <h4 className="font-serif text-xl text-white mb-2">
                  Activation Records &amp; Space Complexity
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed font-light mb-4">
                  Each recursive invocation claims a stack frame with its own program counter, local variables, and return address. When depth hits O(n) without tail call optimization, the machine risks a stack overflow.
                </p>
                <div className="space-y-2 text-xs font-mono text-slate-300">
                  <div className="flex items-center justify-between p-2 rounded bg-[#0E1017] border border-white/[0.04]">
                    <span className="text-slate-500">Maximum Frame Depth</span>
                    <span className="text-violet-400 font-bold">O(log n) to O(n)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-[#0E1017] border border-white/[0.04]">
                    <span className="text-slate-500">Stack Unwinding Cost</span>
                    <span className="text-emerald-400 font-bold">O(1) per frame pop</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Stack Pointer: SP_ACTIVE</span>
                <Link href="/learn/stack" className="text-violet-400 hover:text-violet-300 transition-colors">
                  Open Stack Visualizer &rarr;
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
