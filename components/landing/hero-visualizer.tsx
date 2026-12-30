'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Square, SkipForward, Shuffle, RotateCcw, Terminal } from 'lucide-react';
import { audioSynth } from '@/lib/sound';

type SortBadge = 'IDLE' | 'CMP' | 'SWAP' | 'DONE';

interface BarState {
  value: number;
  state: 'default' | 'comparing' | 'swapping' | 'sorted';
}

interface SortStep {
  bars: BarState[];
  badge: SortBadge;
  swaps: number;
  cmps: number;
  ptrI: number;
  ptrJ: number;
}

function computeBubbleSteps(initBars: BarState[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = initBars.map(b => ({ ...b }));
  let sw = 0;
  let cm = 0;

  const snap = (badge: SortBadge, i = -1, j = -1): SortStep => ({
    bars: arr.map(b => ({ ...b })),
    badge,
    swaps: sw,
    cmps: cm,
    ptrI: i,
    ptrJ: j,
  });

  steps.push(snap('IDLE', -1, -1));

  for (let i = 0; i < arr.length - 1; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      arr.forEach((b, idx) => {
        if (idx < arr.length - i) b.state = 'default';
      });
      arr[j].state = 'comparing';
      arr[j + 1].state = 'comparing';
      cm++;
      steps.push(snap('CMP', j, j + 1));

      if (arr[j].value > arr[j + 1].value) {
        arr[j].state = 'swapping';
        arr[j + 1].state = 'swapping';
        sw++;
        steps.push(snap('SWAP', j, j + 1));

        const temp = arr[j].value;
        arr[j].value = arr[j + 1].value;
        arr[j + 1].value = temp;
        steps.push(snap('SWAP', j, j + 1));
      }
    }
    arr[arr.length - 1 - i].state = 'sorted';
    steps.push(snap('IDLE', -1, -1));
  }
  arr[0].state = 'sorted';
  steps.push(snap('DONE', -1, -1));
  return steps;
}

const BAR_COLOR_MAP: Record<string, string> = {
  default: '#1e293b',
  comparing: '#00F2FE',
  swapping: '#f59e0b',
  sorted: '#10b981',
};

const BADGE_THEMES: Record<SortBadge, { bg: string; color: string; border: string }> = {
  IDLE: { bg: 'rgba(30,41,59,0.8)', color: '#94a3b8', border: 'rgba(148,163,184,0.2)' },
  CMP: { bg: 'rgba(0,242,254,0.14)', color: '#00F2FE', border: 'rgba(0,242,254,0.4)' },
  SWAP: { bg: 'rgba(245,158,11,0.14)', color: '#f59e0b', border: 'rgba(245,158,11,0.4)' },
  DONE: { bg: 'rgba(16,185,129,0.14)', color: '#10b981', border: 'rgba(16,185,129,0.4)' },
};

export function HeroVisualizer() {
  const [bars, setBars] = useState<BarState[]>(() =>
    Array.from({ length: 14 }, () => ({
      value: Math.floor(Math.random() * 84) + 12,
      state: 'default' as const,
    }))
  );
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [badge, setBadge] = useState<SortBadge>('IDLE');
  const [swaps, setSwaps] = useState(0);
  const [cmps, setCmps] = useState(0);
  const [ptrI, setPtrI] = useState(-1);
  const [ptrJ, setPtrJ] = useState(-1);
  const [speed, setSpeed] = useState(85);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const initSteps = useCallback((sourceBars: BarState[]) => {
    const computed = computeBubbleSteps(sourceBars);
    setSteps(computed);
    setStepIdx(0);
    setBars(computed[0].bars);
    setBadge('IDLE');
    setSwaps(0);
    setCmps(0);
    setPtrI(-1);
    setPtrJ(-1);
  }, []);

  useEffect(() => {
    initSteps(bars);
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setStepIdx(prev => {
        const next = prev + 1;
        if (next >= steps.length) {
          setIsPlaying(false);
          audioSynth.click(900, 0.05);
          return prev;
        }
        const st = steps[next];
        setBars(st.bars);
        setBadge(st.badge);
        setSwaps(st.swaps);
        setCmps(st.cmps);
        setPtrI(st.ptrI);
        setPtrJ(st.ptrJ);

        if (st.badge === 'CMP') {
          audioSynth.note(340 + (st.bars[st.ptrI]?.value || 40) * 4, 0.03);
        } else if (st.badge === 'SWAP') {
          audioSynth.click(820, 0.025);
        }
        return next;
      });
    }, speed);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, steps, speed]);

  const handleShuffle = () => {
    audioSynth.click(550, 0.03);
    setIsPlaying(false);
    const newBars: BarState[] = Array.from({ length: 14 }, () => ({
      value: Math.floor(Math.random() * 84) + 12,
      state: 'default' as const,
    }));
    setBars(newBars);
    initSteps(newBars);
  };

  const handleStepForward = () => {
    audioSynth.click(750, 0.02);
    setIsPlaying(false);
    const next = stepIdx + 1;
    if (next < steps.length) {
      const st = steps[next];
      setStepIdx(next);
      setBars(st.bars);
      setBadge(st.badge);
      setSwaps(st.swaps);
      setCmps(st.cmps);
      setPtrI(st.ptrI);
      setPtrJ(st.ptrJ);
      if (st.badge === 'CMP') {
        audioSynth.note(380 + (st.bars[st.ptrI]?.value || 40) * 4, 0.04);
      }
    }
  };

  const isDone = steps.length > 0 && stepIdx >= steps.length - 1;
  const progressPercent = steps.length > 0 ? (stepIdx / (steps.length - 1)) * 100 : 0;
  const badgeTheme = BADGE_THEMES[badge];

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0B0D11] shadow-2xl overflow-hidden backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-white/[0.06] bg-[#0E1017]">
        <div className="flex items-center gap-2.5">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500/70 border border-rose-400/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/70 border border-amber-400/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/70 border border-emerald-400/40" />
          </div>
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <Terminal className="w-3 h-3 text-cyan-400" />
            bubble_kernel.ts
          </span>
        </div>

        <motion.div
          key={badge}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-mono font-bold tracking-widest uppercase shadow-sm"
          style={{
            background: badgeTheme.bg,
            color: badgeTheme.color,
            border: `1px solid ${badgeTheme.border}`,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
          {badge}
        </motion.div>
      </div>

      <div className="relative px-3 sm:px-5 pt-8 pb-4 h-48 flex flex-col justify-end bg-gradient-to-b from-[#0B0D11] to-[#08090C] overflow-x-auto">
        <div className="relative flex items-end gap-[5px] h-36">
          {bars.map((bar, i) => {
            const isI = ptrI === i;
            const isJ = ptrJ === i;
            return (
              <div key={i} className="flex-1 flex flex-col items-center justify-end h-full relative group">
                {(isI || isJ) && (
                  <motion.div
                    initial={{ y: -6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                    className={`absolute -top-6 text-[10px] font-mono font-bold px-1 rounded shadow-sm ${
                      isI ? 'bg-cyan-400 text-black' : 'bg-amber-400 text-black'
                    }`}
                  >
                    {isI && isJ ? 'i,j' : isI ? 'i' : 'j'}
                  </motion.div>
                )}

                <motion.div
                  className="w-full rounded-t-[3px] transition-colors"
                  animate={{
                    height: `${(bar.value / 96) * 100}%`,
                    backgroundColor: BAR_COLOR_MAP[bar.state],
                    boxShadow:
                      bar.state === 'comparing'
                        ? '0 0 10px rgba(0,242,254,0.6)'
                        : bar.state === 'swapping'
                        ? '0 0 12px rgba(245,158,11,0.7)'
                        : bar.state === 'sorted'
                        ? '0 0 8px rgba(16,185,129,0.4)'
                        : 'none',
                  }}
                  transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                />

                <span className="text-[9px] font-mono text-slate-600 mt-1">{i}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="h-[2px] bg-white/[0.04]">
        <motion.div
          className="h-full bg-gradient-to-r from-cyan-400 via-cyan-300 to-emerald-400"
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.12 }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 text-[11px] font-mono border-t border-b border-white/[0.04] bg-[#0E1017]/50">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <span className="text-slate-500">
            CMP <span className="text-cyan-400 font-semibold">{cmps}</span>
          </span>
          <span className="text-slate-500">
            SWP <span className="text-amber-400 font-semibold">{swaps}</span>
          </span>
          <span className="text-slate-500">
            STEP <span className="text-slate-300">{stepIdx}/{steps.length > 0 ? steps.length - 1 : 0}</span>
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <span>SPEED</span>
          <input
            type="range"
            min={20}
            max={200}
            step={10}
            value={200 - speed + 20}
            onChange={e => setSpeed(200 - Number(e.target.value) + 20)}
            className="w-16 h-1 accent-cyan-400 bg-white/[0.1] rounded-lg cursor-pointer"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-3 bg-[#0B0D11]">
        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              audioSynth.click(isPlaying ? 600 : 900, 0.03);
              if (isDone) {
                handleShuffle();
              } else {
                setIsPlaying(!isPlaying);
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all shadow-sm ${
              isPlaying
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_12px_rgba(0,242,254,0.3)]'
            }`}
          >
            {isDone ? <RotateCcw className="w-3.5 h-3.5" /> : isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isDone ? 'REPLAY' : isPlaying ? 'PAUSE' : 'RUN'}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleStepForward}
            disabled={isDone || isPlaying}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 text-xs font-mono hover:bg-white/[0.08] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <SkipForward className="w-3.5 h-3.5" />
            STEP
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleShuffle}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 text-xs font-mono hover:bg-white/[0.08] hover:text-white transition-all"
          >
            <Shuffle className="w-3.5 h-3.5" />
            SEED
          </motion.button>
        </div>

        <span className="text-[10px] font-mono text-slate-500 bg-white/[0.03] px-2 py-0.5 rounded border border-white/[0.05]">
          Worst Case: O(n²)
        </span>
      </div>
    </div>
  );
}
