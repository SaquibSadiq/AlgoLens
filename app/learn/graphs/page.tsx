"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw, Shuffle, GitGraph, Network, ArrowRight } from "lucide-react";
import { Toaster, toast } from "sonner";
import NeumorphicNav from "@/components/neumorphic-nav";
import { useAccent } from "@/lib/accent-theme";
import { fluidSpring, snappyFluidSpring, elasticFluidSpring } from "@/lib/fluid-physics";

interface GraphNode {
  id: string;
  x: number;
  y: number;
}

interface Edge {
  from: string;
  to: string;
  weight: number;
}

const DEFAULT_NODES: GraphNode[] = [
  { id: "A", x: 120, y: 180 },
  { id: "B", x: 260, y: 80 },
  { id: "C", x: 260, y: 280 },
  { id: "D", x: 420, y: 80 },
  { id: "E", x: 420, y: 280 },
  { id: "F", x: 580, y: 180 },
];

const DEFAULT_EDGES: Edge[] = [
  { from: "A", to: "B", weight: 4 },
  { from: "A", to: "C", weight: 2 },
  { from: "B", to: "D", weight: 5 },
  { from: "B", to: "C", weight: 1 },
  { from: "C", to: "E", weight: 8 },
  { from: "C", to: "D", weight: 7 },
  { from: "D", to: "F", weight: 6 },
  { from: "E", to: "D", weight: 2 },
  { from: "E", to: "F", weight: 3 },
];

export default function GraphsPage() {
  const { accentInfo } = useAccent();
  const [nodes, setNodes] = useState<GraphNode[]>(DEFAULT_NODES);
  const [edges] = useState<Edge[]>(DEFAULT_EDGES);

  const [startNode, setStartNode] = useState<string>("A");
  const [targetNode, setTargetNode] = useState<string>("F");
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [visitedNodes, setVisitedNodes] = useState<string[]>([]);
  const [activeEdges, setActiveEdges] = useState<string[]>([]);
  const [traversalQueue, setTraversalQueue] = useState<string[]>([]);
  const [traversalLog, setTraversalLog] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("Topology ready for traversal.");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const abortRef = React.useRef<boolean>(false);

  useEffect(() => {
    return () => {
      abortRef.current = true;
    };
  }, []);

  function resetState() {
    abortRef.current = true;
    setIsProcessing(false);
    setActiveNode(null);
    setVisitedNodes([]);
    setActiveEdges([]);
    setTraversalQueue([]);
    setTraversalLog([]);
    setStatusMessage("Graph reset to base state.");
  }

  function handleRandomize() {
    resetState();
    // Slightly adjust layout positions safely
    setNodes(
      DEFAULT_NODES.map((n) => ({
        ...n,
        x: Math.max(40, Math.min(680, n.x + (Math.random() * 30 - 15))),
        y: Math.max(40, Math.min(320, n.y + (Math.random() * 30 - 15))),
      }))
    );
    setStatusMessage("Randomized node coordinates.");
    toast.info("Coordinates jittered");
  }

  // BFS implementation
  async function runBFS() {
    if (isProcessing) return;
    abortRef.current = false;
    setIsProcessing(true);
    resetState();
    abortRef.current = false;
    setIsProcessing(true);

    if (!nodes.some((n) => n.id === startNode)) {
      setIsProcessing(false);
      toast.error("Invalid start node selected");
      return;
    }

    const queue: string[] = [startNode];
    const visited: string[] = [];
    const log: string[] = [];
    const usedEdges: string[] = [];

    setTraversalQueue([...queue]);
    setStatusMessage(`Initializing BFS starting from Node ${startNode}...`);
    await new Promise((r) => setTimeout(r, 600));
    if (abortRef.current) return;

    while (queue.length > 0) {
      if (abortRef.current) return;
      const current = queue.shift();
      if (!current) break;

      setActiveNode(current);
      visited.push(current);
      log.push(current);
      setVisitedNodes([...visited]);
      setTraversalLog([...log]);
      setTraversalQueue([...queue]);

      setStatusMessage(`Visiting node ${current}. Exploring adjacent neighbors...`);
      await new Promise((r) => setTimeout(r, 700));
      if (abortRef.current) return;

      const neighbors = edges
        .filter((e) => e.from === current || e.to === current)
        .map((e) => (e.from === current ? e.to : e.from))
        .filter((nbr) => !visited.includes(nbr) && !queue.includes(nbr));

      for (const nbr of neighbors) {
        queue.push(nbr);
        usedEdges.push(`${current}-${nbr}`);
        usedEdges.push(`${nbr}-${current}`);
        setActiveEdges([...usedEdges]);
      }
      setTraversalQueue([...queue]);
      await new Promise((r) => setTimeout(r, 400));
      if (abortRef.current) return;
    }

    if (abortRef.current) return;
    setActiveNode(null);
    setIsProcessing(false);
    setStatusMessage(`BFS complete. Visited all reachable nodes in ${log.length} steps.`);
    toast.success("BFS traversal finished");
  }

  // DFS implementation
  async function runDFS() {
    if (isProcessing) return;
    abortRef.current = false;
    setIsProcessing(true);
    resetState();
    abortRef.current = false;
    setIsProcessing(true);

    if (!nodes.some((n) => n.id === startNode)) {
      setIsProcessing(false);
      toast.error("Invalid start node selected");
      return;
    }

    const visited: string[] = [];
    const log: string[] = [];
    const usedEdges: string[] = [];

    async function dfs(curr: string) {
      if (abortRef.current) return;
      visited.push(curr);
      log.push(curr);
      setActiveNode(curr);
      setVisitedNodes([...visited]);
      setTraversalLog([...log]);
      setStatusMessage(`DFS visiting node ${curr}...`);
      await new Promise((r) => setTimeout(r, 700));
      if (abortRef.current) return;

      const neighbors = edges
        .filter((e) => e.from === curr || e.to === curr)
        .map((e) => (e.from === curr ? e.to : e.from))
        .filter((nbr) => !visited.includes(nbr));

      for (const nbr of neighbors) {
        if (abortRef.current) return;
        if (!visited.includes(nbr)) {
          usedEdges.push(`${curr}-${nbr}`);
          usedEdges.push(`${nbr}-${curr}`);
          setActiveEdges([...usedEdges]);
          await dfs(nbr);
        }
      }
    }

    setStatusMessage(`Starting DFS recursion at Node ${startNode}...`);
    await dfs(startNode);

    if (abortRef.current) return;
    setActiveNode(null);
    setIsProcessing(false);
    setStatusMessage(`DFS complete. Explored branch depth: ${log.length} nodes.`);
    toast.success("DFS traversal finished");
  }

  // Dijkstra Shortest Path
  async function runDijkstra() {
    if (isProcessing) return;
    abortRef.current = false;
    setIsProcessing(true);
    resetState();
    abortRef.current = false;
    setIsProcessing(true);

    if (!nodes.some((n) => n.id === startNode) || !nodes.some((n) => n.id === targetNode)) {
      setIsProcessing(false);
      toast.error("Invalid start or target node");
      return;
    }

    const dist: Record<string, number> = {};
    const prev: Record<string, string | null> = {};
    const unvisited = new Set<string>();

    nodes.forEach((n) => {
      dist[n.id] = Infinity;
      prev[n.id] = null;
      unvisited.add(n.id);
    });
    dist[startNode] = 0;

    const visited: string[] = [];
    const usedEdges: string[] = [];

    while (unvisited.size > 0) {
      if (abortRef.current) return;
      let closest: string | null = null;
      let minDistance = Infinity;

      unvisited.forEach((id) => {
        if (dist[id] < minDistance) {
          minDistance = dist[id];
          closest = id;
        }
      });

      if (!closest || minDistance === Infinity) break;

      unvisited.delete(closest);
      visited.push(closest);
      setActiveNode(closest);
      setVisitedNodes([...visited]);
      setStatusMessage(`Dijkstra: Settling node ${closest} (cumulative dist: ${dist[closest]})...`);
      await new Promise((r) => setTimeout(r, 700));
      if (abortRef.current) return;

      if (closest === targetNode) break;

      const outgoing = edges.filter((e) => e.from === closest || e.to === closest);
      for (const edge of outgoing) {
        if (abortRef.current) return;
        const neighbor = edge.from === closest ? edge.to : edge.from;
        if (unvisited.has(neighbor)) {
          const alt = dist[closest] + edge.weight;
          if (alt < dist[neighbor]) {
            dist[neighbor] = alt;
            prev[neighbor] = closest;
            usedEdges.push(`${closest}-${neighbor}`);
            usedEdges.push(`${neighbor}-${closest}`);
            setActiveEdges([...usedEdges]);
          }
        }
      }
    }

    if (abortRef.current) return;

    // Reconstruct path with cycle guard
    const path: string[] = [];
    let curr: string | null = targetNode;
    let cycleLimit = 0;
    while (curr && cycleLimit <= nodes.length + 2) {
      path.unshift(curr);
      curr = prev[curr] ?? null;
      cycleLimit++;
    }

    setTraversalLog(path);
    setActiveNode(null);
    setIsProcessing(false);

    if (dist[targetNode] !== Infinity) {
      setStatusMessage(
        `Shortest path from ${startNode} to ${targetNode} found: ${path.join(" -> ")} (Weight: ${dist[targetNode]})`
      );
      toast.success(`Optimal path weight: ${dist[targetNode]}`);
    } else {
      setStatusMessage(`No viable path between ${startNode} and ${targetNode}.`);
      toast.error("Target unreachable");
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-accent/30 selection:text-foreground">
      <NeumorphicNav
        currentTitle="Graph Traversal Studio"
        category="Graph Theory"
        backHref="/get-started"
      />

      <div className="flex flex-col lg:flex-row flex-1 p-3 sm:p-6 lg:p-8 gap-6 max-w-7xl mx-auto w-full">
        {/* Left Console: Operations */}
        <motion.div
          className="w-full lg:w-80 neu-card p-4 sm:p-6 rounded-2xl flex flex-col justify-between shrink-0 space-y-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={fluidSpring}
        >
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                GRAPH ALGORITHMS
              </span>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Traversal Controls
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Simulate Breadth-First Search, Depth-First Search, and Dijkstra shortest path calculations.
              </p>
            </div>

            {/* Start and Target Nodes */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Origin (Source)
                </label>
                <select
                  value={startNode}
                  onChange={(e) => setStartNode(e.target.value)}
                  disabled={isProcessing}
                  className="w-full neu-inset px-3 py-2 text-foreground rounded-xl text-xs font-bold focus:outline-none cursor-pointer"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id} className="bg-background text-foreground">
                      Node {n.id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Target (Sink)
                </label>
                <select
                  value={targetNode}
                  onChange={(e) => setTargetNode(e.target.value)}
                  disabled={isProcessing}
                  className="w-full neu-inset px-3 py-2 text-foreground rounded-xl text-xs font-bold focus:outline-none cursor-pointer"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id} className="bg-background text-foreground">
                      Node {n.id}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Algorithm Triggers */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                Execution Modes
              </span>
              <motion.button
                onClick={runBFS}
                disabled={isProcessing}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="w-full py-2.5 neu-button-accent text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2"
              >
                <Network className="w-3.5 h-3.5" />
                <span>Run BFS (Breadth-First)</span>
              </motion.button>
              <motion.button
                onClick={runDFS}
                disabled={isProcessing}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="w-full py-2.5 neu-button text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2 text-foreground"
              >
                <GitGraph className="w-3.5 h-3.5" />
                <span>Run DFS (Depth-First)</span>
              </motion.button>
              <motion.button
                onClick={runDijkstra}
                disabled={isProcessing}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="w-full py-2.5 neu-button text-amber-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run Dijkstra (Shortest Path)</span>
              </motion.button>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2 pt-2">
              <motion.button
                onClick={handleRandomize}
                disabled={isProcessing}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="flex-1 py-2 neu-button text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-foreground"
              >
                <Shuffle className="w-3.5 h-3.5" /> Jitter Graph
              </motion.button>
              <motion.button
                onClick={resetState}
                disabled={isProcessing}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="py-2 px-3 neu-button text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center text-muted-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Right Pane: Visualizer Canvas & Inspection */}
        <motion.div
          className="flex-1 neu-card p-4 sm:p-8 rounded-2xl flex flex-col justify-start overflow-y-auto space-y-6"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={fluidSpring}
        >
          {/* Header Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 dark:border-white/5 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-foreground">
                Graph Topology Canvas
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Weighted graph visualization with fluid spring edges and active frontier highlights
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Vertices</span>
                <span className="text-sm font-mono font-black" style={{ color: accentInfo.hex }}>
                  {nodes.length}
                </span>
              </div>
              <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Edges</span>
                <span className="text-sm font-mono font-black text-foreground">{edges.length}</span>
              </div>
            </div>
          </div>

          {/* SVG Graph Canvas */}
          <div className="neu-inset p-2 sm:p-6 rounded-2xl flex items-center justify-center min-h-[340px] sm:min-h-[380px] relative overflow-x-auto">
            <svg viewBox="0 0 720 360" className="min-w-[500px] w-full max-w-[720px] h-auto">
              {/* Render Edges */}
              {edges.map((edge, idx) => {
                const source = nodes.find((n) => n.id === edge.from);
                const target = nodes.find((n) => n.id === edge.to);
                if (!source || !target) return null;

                const isEdgeActive =
                  activeEdges.includes(`${edge.from}-${edge.to}`) ||
                  activeEdges.includes(`${edge.to}-${edge.from}`);

                const midX = (source.x + target.x) / 2;
                const midY = (source.y + target.y) / 2;

                return (
                  <g key={idx}>
                    <line
                      x1={source.x}
                      y1={source.y}
                      x2={target.x}
                      y2={target.y}
                      stroke={isEdgeActive ? accentInfo.hex : "currentColor"}
                      className={isEdgeActive ? "" : "text-foreground/20 dark:text-white/20"}
                      strokeWidth={isEdgeActive ? "3.5" : "2"}
                      strokeDasharray={isEdgeActive ? "none" : "none"}
                    />
                    {/* Edge Weight Pill */}
                    <circle cx={midX} cy={midY} r={10} fill="var(--neu-bg)" />
                    <text
                      x={midX}
                      y={midY}
                      textAnchor="middle"
                      dy="0.35em"
                      className="text-[10px] font-mono font-bold fill-muted-foreground"
                    >
                      {edge.weight}
                    </text>
                  </g>
                );
              })}

              {/* Render Vertices */}
              {nodes.map((node) => {
                const isActive = activeNode === node.id;
                const isVisited = visitedNodes.includes(node.id);
                const isStart = node.id === startNode;
                const isTarget = node.id === targetNode;

                return (
                  <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    <motion.circle
                      r={24}
                      className={
                        isActive
                          ? "fill-current"
                          : isVisited
                          ? "fill-current opacity-80"
                          : "fill-current opacity-10"
                      }
                      style={{
                        color: isActive
                          ? accentInfo.hex
                          : isVisited
                          ? accentInfo.hex
                          : "var(--neu-bg)",
                      }}
                      initial={{ scale: 0.8 }}
                      animate={{ scale: isActive ? 1.25 : 1 }}
                      transition={elasticFluidSpring}
                    />
                    <circle
                      r={24}
                      fill="none"
                      stroke={isActive ? accentInfo.hex : "currentColor"}
                      className={isActive ? "" : "text-foreground/30 dark:text-white/30"}
                      strokeWidth={isStart || isTarget ? "3.5" : "2"}
                    />
                    <text
                      textAnchor="middle"
                      dy="0.35em"
                      className={`text-sm font-mono font-black pointer-events-none ${
                        isActive
                          ? "fill-white"
                          : isVisited
                          ? "fill-white"
                          : "fill-foreground"
                      }`}
                    >
                      {node.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Real-Time Queue / Frontier Stream */}
          {traversalQueue.length > 0 && (
            <div className="neu-flat p-4 rounded-xl space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                Active Frontier Queue (FIFO Buffer)
              </span>
              <div className="flex flex-wrap gap-2 items-center overflow-x-auto">
                {traversalQueue.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={snappyFluidSpring}
                    className="neu-inset px-3 py-1.5 rounded-lg text-xs font-mono font-black"
                    style={{ color: accentInfo.hex }}
                  >
                    Node {item}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Traversal History Tape */}
          {traversalLog.length > 0 && (
            <div className="neu-flat p-4 rounded-xl space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                Computed Path / Traversal Order
              </span>
              <div className="flex flex-wrap gap-2 items-center">
                {traversalLog.map((id, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={snappyFluidSpring}
                    className="neu-inset px-3 py-1 rounded-lg text-xs font-mono font-black flex items-center gap-1.5"
                  >
                    <span style={{ color: accentInfo.hex }}>{id}</span>
                    {idx < traversalLog.length - 1 && (
                      <ArrowRight className="w-3 h-3 text-muted-foreground/60" />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Status Message */}
          <div className="neu-inset p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                Console Output
              </span>
              <p className="text-xs font-mono font-medium text-foreground mt-0.5">
                {statusMessage}
              </p>
            </div>
            {isProcessing && (
              <div
                className="w-2.5 h-2.5 rounded-full animate-ping"
                style={{ backgroundColor: accentInfo.hex }}
              />
            )}
          </div>

          {/* Theoretical Big-O & Properties Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">BFS Time Complexity</span>
              <span className="text-base font-bold font-mono text-emerald-500">O(V + E)</span>
              <p className="text-[11px] text-muted-foreground mt-1">Explores level-by-level using a FIFO queue; guarantees shortest path on unweighted graphs.</p>
            </div>
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">DFS Time Complexity</span>
              <span className="text-base font-bold font-mono text-sky-500">O(V + E)</span>
              <p className="text-[11px] text-muted-foreground mt-1">Dives deep along branches before backtracking; foundational for topological sorting.</p>
            </div>
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Dijkstra Complexity</span>
              <span className="text-base font-bold font-mono text-amber-500">O((V + E) log V)</span>
              <p className="text-[11px] text-muted-foreground mt-1">Greedy minimum distance expansion using priority heaps for non-negative weighted graphs.</p>
            </div>
          </div>
        </motion.div>
      </div>
      <Toaster position="bottom-right" />
    </div>
  );
}
