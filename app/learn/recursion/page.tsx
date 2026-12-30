"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, RotateCcw, SkipForward, Layers, Cpu } from "lucide-react";
import { Toaster, toast } from "sonner";
import NeumorphicNav from "@/components/neumorphic-nav";
import { useAccent } from "@/lib/accent-theme";
import { fluidSpring, snappyFluidSpring, elasticFluidSpring } from "@/lib/fluid-physics";

interface CallFrame {
  id: string;
  name: string;
  arg: number;
  status: "calling" | "waiting" | "returned";
  returnedVal?: number;
}

export default function RecursionPage() {
  const { accentInfo } = useAccent();
  const [activeTab, setActiveTab] = useState<"fibonacci" | "factorial" | "hanoi">("factorial");

  // Factorial / Fibonacci State
  const [inputN, setInputN] = useState<number>(4);
  const [callStack, setCallStack] = useState<CallFrame[]>([]);
  const [callHistory, setCallHistory] = useState<string[]>([]);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("Ready to explore recursive call stack expansion.");

  // Hanoi State
  const [hanoiDisks, setHanoiDisks] = useState<number>(3);
  const [pegs, setPegs] = useState<{ A: number[]; B: number[]; C: number[] }>({
    A: [3, 2, 1],
    B: [],
    C: [],
  });
  const [hanoiStepIndex, setHanoiStepIndex] = useState<number>(0);
  const hanoiMovesRef = useRef<{ disk: number; from: "A" | "B" | "C"; to: "A" | "B" | "C" }[]>([]);

  const abortRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      abortRef.current = true;
    };
  }, []);

  // Calculate Hanoi moves
  useEffect(() => {
    const safeDisks = Math.max(1, Math.min(6, isNaN(hanoiDisks) ? 3 : hanoiDisks));
    const moves: { disk: number; from: "A" | "B" | "C"; to: "A" | "B" | "C" }[] = [];
    function solveHanoi(n: number, from: "A" | "B" | "C", to: "A" | "B" | "C", aux: "A" | "B" | "C") {
      if (n <= 0) return;
      solveHanoi(n - 1, from, aux, to);
      moves.push({ disk: n, from, to });
      solveHanoi(n - 1, aux, to, from);
    }
    solveHanoi(safeDisks, "A", "C", "B");
    hanoiMovesRef.current = moves;
    resetHanoi();
  }, [hanoiDisks]);

  function resetHanoi() {
    abortRef.current = true;
    setIsAutoPlaying(false);
    const safeDisks = Math.max(1, Math.min(6, isNaN(hanoiDisks) ? 3 : hanoiDisks));
    const initialA = Array.from({ length: safeDisks }, (_, i) => safeDisks - i);
    setPegs({ A: initialA, B: [], C: [] });
    setHanoiStepIndex(0);
    setStatusMessage(`Tower of Hanoi reset with ${safeDisks} disks.`);
  }

  function stepHanoi() {
    if (hanoiStepIndex >= hanoiMovesRef.current.length) {
      toast.success("Tower of Hanoi completed!");
      return;
    }
    const move = hanoiMovesRef.current[hanoiStepIndex];
    if (!move) return;
    setPegs((prev) => {
      if (!prev[move.from] || prev[move.from].length === 0) return prev;
      const nextPegs = {
        A: [...prev.A],
        B: [...prev.B],
        C: [...prev.C],
      };
      const disk = nextPegs[move.from].pop();
      if (disk !== undefined) {
        nextPegs[move.to].push(disk);
      }
      return nextPegs;
    });
    setHanoiStepIndex((prev) => prev + 1);
    setStatusMessage(`Moved disk ${move.disk} from Peg ${move.from} to Peg ${move.to}.`);
  }

  // Factorial execution simulation
  async function runFactorialSimulation() {
    if (isAutoPlaying) return;
    abortRef.current = false;
    setIsAutoPlaying(true);
    setCallStack([]);
    setCallHistory([]);

    const safeN = Math.max(1, Math.min(6, isNaN(inputN) ? 4 : inputN));
    const stack: CallFrame[] = [];
    setStatusMessage(`Beginning factorial recursion for n = ${safeN}...`);
    await new Promise((r) => setTimeout(r, 600));
    if (abortRef.current) return;

    // Expansion phase
    for (let i = safeN; i >= 1; i--) {
      if (abortRef.current) return;
      const frame: CallFrame = {
        id: `fact-${i}`,
        name: `fact(${i})`,
        arg: i,
        status: i === 1 ? "returned" : "calling",
        returnedVal: i === 1 ? 1 : undefined,
      };
      stack.push(frame);
      setCallStack([...stack]);
      setCallHistory((prev) => [...prev, `PUSH: fact(${i}) added to call stack`]);
      setStatusMessage(`Pushed call frame fact(${i}) to call stack.`);
      await new Promise((r) => setTimeout(r, 700));
      if (abortRef.current) return;
    }

    // Unwinding phase
    let currentVal = 1;
    for (let i = 1; i <= safeN; i++) {
      if (abortRef.current) return;
      currentVal = currentVal * i;
      const frameIdx = stack.findIndex((f) => f.arg === i);
      if (frameIdx !== -1) {
        stack[frameIdx].status = "returned";
        stack[frameIdx].returnedVal = currentVal;
      }
      setCallStack([...stack]);
      setCallHistory((prev) => [...prev, `RETURN: fact(${i}) evaluated to ${currentVal}`]);
      setStatusMessage(`Unwinding frame fact(${i}) -> returns ${currentVal}.`);
      await new Promise((r) => setTimeout(r, 700));
      if (abortRef.current) return;
    }

    if (abortRef.current) return;
    setIsAutoPlaying(false);
    setStatusMessage(`Recursion unwound successfully! factorial(${safeN}) = ${currentVal}`);
    toast.success(`Result: ${currentVal}`);
  }

  // Fibonacci call simulation
  async function runFibonacciSimulation() {
    if (isAutoPlaying) return;
    abortRef.current = false;
    setIsAutoPlaying(true);
    setCallStack([]);
    setCallHistory([]);

    const safeN = Math.max(1, Math.min(5, isNaN(inputN) ? 4 : inputN));
    const stack: CallFrame[] = [];
    const history: string[] = [];

    async function fib(n: number, id: string): Promise<number> {
      if (abortRef.current) return n;
      const frame: CallFrame = {
        id,
        name: `fib(${n})`,
        arg: n,
        status: "calling",
      };
      stack.push(frame);
      setCallStack([...stack]);
      history.push(`PUSH: fib(${n}) frame`);
      setCallHistory([...history]);
      setStatusMessage(`Evaluating fib(${n})...`);
      await new Promise((r) => setTimeout(r, 600));
      if (abortRef.current) return n;

      if (n <= 1) {
        frame.status = "returned";
        frame.returnedVal = n;
        setCallStack([...stack]);
        history.push(`RETURN: fib(${n}) = ${n}`);
        setCallHistory([...history]);
        await new Promise((r) => setTimeout(r, 400));
        if (abortRef.current) return n;
        stack.pop();
        setCallStack([...stack]);
        return n;
      }

      frame.status = "waiting";
      setCallStack([...stack]);
      const left = await fib(n - 1, `${id}-L`);
      if (abortRef.current) return left;
      const right = await fib(n - 2, `${id}-R`);
      if (abortRef.current) return left + right;

      const res = left + right;
      frame.status = "returned";
      frame.returnedVal = res;
      setCallStack([...stack]);
      history.push(`RETURN: fib(${n}) = ${left} + ${right} = ${res}`);
      setCallHistory([...history]);
      await new Promise((r) => setTimeout(r, 500));
      if (abortRef.current) return res;
      stack.pop();
      setCallStack([...stack]);
      return res;
    }

    const finalResult = await fib(safeN, "root");
    if (abortRef.current) return;
    setIsAutoPlaying(false);
    setStatusMessage(`Fibonacci recursion unwound. fib(${safeN}) = ${finalResult}`);
    toast.success(`fib(${safeN}) = ${finalResult}`);
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-accent/30 selection:text-foreground">
      <NeumorphicNav
        currentTitle="Recursion Laboratory"
        category="Algorithms & Paradigms"
        backHref="/get-started"
      />

      <div className="flex flex-col lg:flex-row flex-1 p-3 sm:p-6 lg:p-8 gap-6 max-w-7xl mx-auto w-full">
        {/* Left Console: Operation Settings */}
        <motion.div
          className="w-full lg:w-80 neu-card p-4 sm:p-6 rounded-2xl flex flex-col justify-between shrink-0 space-y-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={fluidSpring}
        >
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                STACK DYNAMICS
              </span>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Recursion Chamber
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Explore execution stack frame allocation, base conditions, and call unwinding.
              </p>
            </div>

            {/* Paradigm Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                Model Paradigm
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 neu-inset rounded-xl">
                {(["factorial", "fibonacci", "hanoi"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      abortRef.current = true;
                      setIsAutoPlaying(false);
                      setActiveTab(tab);
                      setCallStack([]);
                      setCallHistory([]);
                    }}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-all capitalize cursor-pointer ${
                      activeTab === tab ? "neu-button-accent font-black shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Parameter Input */}
            {activeTab !== "hanoi" ? (
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Input Value (n): {inputN}
                </label>
                <input
                  type="range"
                  min="2"
                  max="5"
                  value={inputN}
                  disabled={isAutoPlaying}
                  onChange={(e) => setInputN(parseInt(e.target.value))}
                  className="w-full accent-[var(--accent-primary)] cursor-pointer"
                />
                <span className="text-[10px] text-muted-foreground block text-right font-mono">
                  Complexity: {activeTab === "fibonacci" ? "O(2ⁿ) Tree Calls" : "O(n) Linear Stack"}
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Tower Height (Disks): {hanoiDisks}
                </label>
                <input
                  type="range"
                  min="3"
                  max="5"
                  value={hanoiDisks}
                  onChange={(e) => setHanoiDisks(parseInt(e.target.value))}
                  className="w-full accent-[var(--accent-primary)] cursor-pointer"
                />
                <span className="text-[10px] text-muted-foreground block text-right font-mono">
                  Total moves: {Math.pow(2, hanoiDisks) - 1} steps
                </span>
              </div>
            )}

            {/* Trigger Operations */}
            <div className="space-y-2 pt-1">
              {activeTab === "factorial" && (
                <motion.button
                  onClick={runFactorialSimulation}
                  disabled={isAutoPlaying}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={snappyFluidSpring}
                  className="w-full py-2.5 neu-button-accent text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Execute Factorial Call Stack</span>
                </motion.button>
              )}

              {activeTab === "fibonacci" && (
                <motion.button
                  onClick={runFibonacciSimulation}
                  disabled={isAutoPlaying}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={snappyFluidSpring}
                  className="w-full py-2.5 neu-button-accent text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Execute Fibonacci Call Tree</span>
                </motion.button>
              )}

              {activeTab === "hanoi" && (
                <div className="space-y-2">
                  <motion.button
                    onClick={stepHanoi}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={snappyFluidSpring}
                    className="w-full py-2.5 neu-button-accent text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Next Move ({hanoiStepIndex}/{Math.pow(2, hanoiDisks) - 1})</span>
                  </motion.button>
                  <motion.button
                    onClick={resetHanoi}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={snappyFluidSpring}
                    className="w-full py-2 neu-button text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-muted-foreground"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Pegs
                  </motion.button>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Right Pane: Visual Execution Stage */}
        <motion.div
          className="flex-1 neu-card p-4 sm:p-8 rounded-2xl flex flex-col justify-start overflow-y-auto space-y-6"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={fluidSpring}
        >
          {/* Header Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 dark:border-white/5 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-foreground capitalize">
                {activeTab} Execution Stage
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Physical stack frame allocation and recursive state mechanics
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Stack Depth</span>
                <span className="text-sm font-mono font-black" style={{ color: accentInfo.hex }}>
                  {activeTab === "hanoi" ? hanoiStepIndex : callStack.length}
                </span>
              </div>
            </div>
          </div>

          {/* Visualizer Area */}
          {activeTab !== "hanoi" ? (
            /* Call Stack Well */
            <div className="neu-inset p-4 sm:p-6 rounded-2xl min-h-[360px] flex flex-col items-center justify-center relative">
              <div className="w-full max-w-md flex flex-col-reverse gap-2.5">
                <AnimatePresence>
                  {callStack.map((frame, index) => (
                    <motion.div
                      key={frame.id}
                      layout
                      initial={{ opacity: 0, y: -30, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={elasticFluidSpring}
                      className={`p-3.5 rounded-xl flex items-center justify-between font-mono ${
                        frame.status === "returned"
                          ? "neu-button-accent font-black shadow-lg"
                          : "neu-flat font-bold text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] neu-inset px-2 py-0.5 rounded-md text-muted-foreground">
                          Frame #{index}
                        </span>
                        <span className="text-sm font-black">{frame.name}</span>
                      </div>
                      <span className="text-xs font-bold">
                        {frame.status === "returned"
                          ? `Evaluated: ${frame.returnedVal}`
                          : frame.status === "waiting"
                          ? "Awaiting subcalls..."
                          : "Active Frame"}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {callStack.length === 0 && (
                  <div className="text-center py-16">
                    <Layers className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                    <p className="text-sm font-semibold text-muted-foreground">Stack is empty.</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      Execute the recursion simulation from the sidebar to observe call frames.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Tower of Hanoi Pegs Stage */
            <div className="neu-inset p-3 sm:p-10 rounded-2xl min-h-[360px] flex items-end justify-around relative overflow-x-auto">
              <div className="flex items-end justify-around w-full min-w-[340px] relative">
                {(["A", "B", "C"] as const).map((pegKey) => (
                  <div key={pegKey} className="flex flex-col items-center relative w-1/3">
                    {/* Peg Pole */}
                    <div className="w-3 h-48 bg-foreground/20 dark:bg-white/20 rounded-t-full mb-0" />
                    {/* Peg Base */}
                    <div className="w-24 sm:w-28 h-3.5 neu-flat rounded-full" />
                    <span className="text-xs font-mono font-black text-muted-foreground mt-2">
                      PEG {pegKey}
                    </span>

                    {/* Disks on this Peg */}
                    <div className="absolute bottom-6 flex flex-col-reverse items-center gap-1.5 w-full">
                      <AnimatePresence>
                        {pegs[pegKey].map((diskSize) => (
                          <motion.div
                            key={diskSize}
                            layout
                            initial={{ opacity: 0, y: -50 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -50 }}
                            transition={elasticFluidSpring}
                            style={{
                              width: `${diskSize * 24 + 18}px`,
                              backgroundColor: accentInfo.hex,
                            }}
                            className="h-6 rounded-lg shadow-md flex items-center justify-center text-white text-[10px] font-mono font-black"
                          >
                            Disk {diskSize}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Console Feedback Status */}
          <div className="neu-inset p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                Execution Status
              </span>
              <p className="text-xs font-mono font-medium text-foreground mt-0.5">
                {statusMessage}
              </p>
            </div>
            {isAutoPlaying && (
              <div
                className="w-2.5 h-2.5 rounded-full animate-ping"
                style={{ backgroundColor: accentInfo.hex }}
              />
            )}
          </div>

          {/* History Event Tape */}
          {callHistory.length > 0 && (
            <div className="neu-flat p-4 rounded-xl space-y-2 max-h-40 overflow-y-auto">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                Execution Event Trace
              </span>
              <div className="space-y-1 font-mono text-[11px]">
                {callHistory.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-muted-foreground/50">[{idx + 1}]</span>
                    <span className={item.startsWith("RETURN") ? "text-emerald-500 font-bold" : "text-foreground"}>
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Theory Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Base Case</span>
              <span className="text-base font-bold font-mono text-emerald-500">Terminating Condition</span>
              <p className="text-[11px] text-muted-foreground mt-1">Prevents infinite call loop and stack overflow errors.</p>
            </div>
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Call Stack</span>
              <span className="text-base font-bold font-mono text-sky-500">LIFO Frame Allocation</span>
              <p className="text-[11px] text-muted-foreground mt-1">Each recursion allocates local variables, returning upon child completion.</p>
            </div>
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Tower of Hanoi</span>
              <span className="text-base font-bold font-mono text-amber-500">2ⁿ - 1 Steps</span>
              <p className="text-[11px] text-muted-foreground mt-1">Classic divide-and-conquer proof of exponential recursive time complexity.</p>
            </div>
          </div>
        </motion.div>
      </div>
      <Toaster position="bottom-right" />
    </div>
  );
}
