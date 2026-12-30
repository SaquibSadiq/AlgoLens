"use client";
import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Plus, Search, RotateCcw, Shuffle, ChevronRight, Binary } from "lucide-react";
import { Toaster, toast } from "sonner";
import NeumorphicNav from "@/components/neumorphic-nav";
import { useAccent } from "@/lib/accent-theme";
import { fluidSpring, snappyFluidSpring, elasticFluidSpring } from "@/lib/fluid-physics";

interface BSTNode {
  value: number;
  left: BSTNode | null;
  right: BSTNode | null;
}

interface PositionedNode {
  value: number;
  x: number;
  y: number;
  left: PositionedNode | null;
  right: PositionedNode | null;
}

export default function TreesVisualizationPage() {
  const { accentInfo } = useAccent();
  const [root, setRoot] = useState<BSTNode | null>(null);
  const [inputValue, setInputValue] = useState<string>("");
  const [searchValue, setSearchValue] = useState<string>("");
  const [activeNode, setActiveNode] = useState<number | null>(null);
  const [visitedNodes, setVisitedNodes] = useState<number[]>([]);
  const [traversalResult, setTraversalResult] = useState<number[]>([]);
  const [traversalType, setTraversalType] = useState<string>("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("Binary Search Tree loaded. Ready for operations.");

  const abortRef = React.useRef<boolean>(false);

  useEffect(() => {
    return () => {
      abortRef.current = true;
    };
  }, []);

  // Initialize with balanced default tree
  useEffect(() => {
    const defaultVals = [50, 30, 70, 20, 40, 60, 80];
    let newRoot: BSTNode | null = null;
    for (const val of defaultVals) {
      newRoot = insertBST(newRoot, val);
    }
    setRoot(newRoot);
  }, []);

  function insertBST(node: BSTNode | null, value: number): BSTNode {
    if (!node) return { value, left: null, right: null };
    if (value < node.value) {
      node.left = insertBST(node.left, value);
    } else if (value > node.value) {
      node.right = insertBST(node.right, value);
    }
    return node;
  }

  function handleInsert() {
    const val = parseInt(inputValue);
    if (isNaN(val)) {
      toast.error("Please enter a valid integer");
      return;
    }
    if (val < -999 || val > 999) {
      toast.error("Values must be between -999 and 999");
      return;
    }
    if (nodesList.length >= 20) {
      toast.error("Maximum 20 nodes allowed for visual clarity");
      return;
    }
    abortRef.current = true;
    setIsAnimating(false);
    setRoot((prev) => insertBST(prev ? JSON.parse(JSON.stringify(prev)) : null, val));
    setStatusMessage(`Inserted node ${val} into BST.`);
    toast.success(`Inserted ${val}`);
    setInputValue("");
  }

  function handleRandomize() {
    abortRef.current = true;
    setIsAnimating(false);
    const randomSet = new Set<number>();
    while (randomSet.size < 7) {
      randomSet.add(Math.floor(Math.random() * 90) + 10);
    }
    let newRoot: BSTNode | null = null;
    randomSet.forEach((v) => {
      newRoot = insertBST(newRoot, v);
    });
    setRoot(newRoot);
    setVisitedNodes([]);
    setActiveNode(null);
    setTraversalResult([]);
    setStatusMessage("Generated new balanced BST topology.");
    toast.info("Generated random tree");
  }

  function handleClear() {
    abortRef.current = true;
    setIsAnimating(false);
    setRoot(null);
    setVisitedNodes([]);
    setActiveNode(null);
    setTraversalResult([]);
    setStatusMessage("Tree cleared.");
  }

  // Traversal algorithms
  async function runTraversal(type: "inorder" | "preorder" | "postorder" | "levelorder") {
    if (!root || isAnimating) return;
    abortRef.current = false;
    setIsAnimating(true);
    setTraversalType(type.toUpperCase());
    setActiveNode(null);
    setVisitedNodes([]);
    setTraversalResult([]);

    const sequence: number[] = [];

    if (type === "inorder") {
      function inorder(n: BSTNode | null) {
        if (!n) return;
        inorder(n.left);
        sequence.push(n.value);
        inorder(n.right);
      }
      inorder(root);
    } else if (type === "preorder") {
      function preorder(n: BSTNode | null) {
        if (!n) return;
        sequence.push(n.value);
        preorder(n.left);
        preorder(n.right);
      }
      preorder(root);
    } else if (type === "postorder") {
      function postorder(n: BSTNode | null) {
        if (!n) return;
        postorder(n.left);
        postorder(n.right);
        sequence.push(n.value);
      }
      postorder(root);
    } else if (type === "levelorder") {
      const q: BSTNode[] = [root];
      while (q.length > 0) {
        const curr = q.shift();
        if (!curr) break;
        sequence.push(curr.value);
        if (curr.left) q.push(curr.left);
        if (curr.right) q.push(curr.right);
      }
    }

    const collected: number[] = [];
    for (const val of sequence) {
      if (abortRef.current) return;
      setActiveNode(val);
      collected.push(val);
      setVisitedNodes([...collected]);
      setTraversalResult([...collected]);
      setStatusMessage(`Traversing node ${val}...`);
      await new Promise((r) => setTimeout(r, 600));
      if (abortRef.current) return;
    }

    if (abortRef.current) return;
    setActiveNode(null);
    setIsAnimating(false);
    setStatusMessage(`Completed ${type.toUpperCase()} traversal across ${sequence.length} nodes.`);
    toast.success(`${type.toUpperCase()} complete`);
  }

  async function handleSearch() {
    const target = parseInt(searchValue);
    if (isNaN(target) || !root || isAnimating) return;
    abortRef.current = false;
    setIsAnimating(true);
    setVisitedNodes([]);
    setTraversalResult([]);

    let curr: BSTNode | null = root;
    const path: number[] = [];
    let found = false;

    while (curr) {
      if (abortRef.current) return;
      path.push(curr.value);
      setActiveNode(curr.value);
      setVisitedNodes([...path]);
      setStatusMessage(`Comparing target ${target} with current node ${curr.value}...`);
      await new Promise((r) => setTimeout(r, 700));
      if (abortRef.current) return;

      if (curr.value === target) {
        found = true;
        break;
      } else if (target < curr.value) {
        curr = curr.left;
      } else {
        curr = curr.right;
      }
    }

    if (abortRef.current) return;
    setIsAnimating(false);
    if (found) {
      setStatusMessage(`Target ${target} located! Path length: ${path.length} hops.`);
      toast.success(`Found node ${target}`);
    } else {
      setActiveNode(null);
      setStatusMessage(`Target ${target} does not exist in the BST.`);
      toast.error(`Node ${target} not found`);
    }
  }

  // Calculate layout coordinates
  const positionedTree = useMemo(() => {
    if (!root) return null;

    function layout(
      node: BSTNode | null,
      x: number,
      y: number,
      offset: number
    ): PositionedNode | null {
      if (!node) return null;
      return {
        value: node.value,
        x,
        y,
        left: layout(node.left, x - offset, y + 80, offset / 1.9),
        right: layout(node.right, x + offset, y + 80, offset / 1.9),
      };
    }

    return layout(root, 400, 60, 160);
  }, [root]);

  // Flatten nodes and edges for SVG rendering
  const { nodesList, edgesList } = useMemo(() => {
    const nodes: PositionedNode[] = [];
    const edges: { x1: number; y1: number; x2: number; y2: number }[] = [];

    function traverse(p: PositionedNode | null) {
      if (!p) return;
      nodes.push(p);
      if (p.left) {
        edges.push({ x1: p.x, y1: p.y, x2: p.left.x, y2: p.left.y });
        traverse(p.left);
      }
      if (p.right) {
        edges.push({ x1: p.x, y1: p.y, x2: p.right.x, y2: p.right.y });
        traverse(p.right);
      }
    }

    traverse(positionedTree);
    return { nodesList: nodes, edgesList: edges };
  }, [positionedTree]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-accent/30 selection:text-foreground">
      <NeumorphicNav
        currentTitle="Binary Search Tree"
        category="Hierarchical Structures"
        backHref="/get-started"
      />

      <div className="flex flex-col lg:flex-row flex-1 p-3 sm:p-6 lg:p-8 gap-6 max-w-7xl mx-auto w-full">
        {/* Left Console: Controls */}
        <motion.div
          className="w-full lg:w-80 neu-card p-4 sm:p-6 rounded-2xl flex flex-col justify-between shrink-0 space-y-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={fluidSpring}
        >
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                BST TOPOLOGY
              </span>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Tree Workbench
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Left subtrees contain values smaller than parent; right subtrees contain greater values.
              </p>
            </div>

            {/* Insert Value */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                Insert Value
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleInsert()}
                  placeholder="e.g. 55"
                  disabled={isAnimating}
                  className="flex-1 neu-inset px-3 py-2 text-foreground placeholder:text-muted-foreground rounded-xl text-xs font-medium focus:outline-none"
                />
                <motion.button
                  onClick={handleInsert}
                  disabled={isAnimating}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={snappyFluidSpring}
                  className="px-3.5 py-2 neu-button-accent text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Insert
                </motion.button>
              </div>
            </div>

            {/* Search Value */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                Find Key in Tree
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Search value"
                  disabled={isAnimating}
                  className="flex-1 neu-inset px-3 py-2 text-foreground placeholder:text-muted-foreground rounded-xl text-xs font-medium focus:outline-none"
                />
                <motion.button
                  onClick={handleSearch}
                  disabled={isAnimating}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={snappyFluidSpring}
                  className="px-3.5 py-2 neu-button text-sky-500 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" /> Find
                </motion.button>
              </div>
            </div>

            {/* Tree Traversals */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                Traversals
              </span>
              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  onClick={() => runTraversal("inorder")}
                  disabled={isAnimating}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={snappyFluidSpring}
                  className="py-2 px-3 neu-button text-xs font-bold rounded-xl cursor-pointer text-foreground"
                >
                  In-Order (Sorted)
                </motion.button>
                <motion.button
                  onClick={() => runTraversal("preorder")}
                  disabled={isAnimating}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={snappyFluidSpring}
                  className="py-2 px-3 neu-button text-xs font-bold rounded-xl cursor-pointer text-foreground"
                >
                  Pre-Order
                </motion.button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  onClick={() => runTraversal("postorder")}
                  disabled={isAnimating}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={snappyFluidSpring}
                  className="py-2 px-3 neu-button text-xs font-bold rounded-xl cursor-pointer text-foreground"
                >
                  Post-Order
                </motion.button>
                <motion.button
                  onClick={() => runTraversal("levelorder")}
                  disabled={isAnimating}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={snappyFluidSpring}
                  className="py-2 px-3 neu-button text-xs font-bold rounded-xl cursor-pointer text-foreground"
                >
                  Level-Order (BFS)
                </motion.button>
              </div>
            </div>

            {/* Generation & Reset */}
            <div className="pt-2 flex gap-2">
              <motion.button
                onClick={handleRandomize}
                disabled={isAnimating}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="flex-1 py-2 neu-button text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-foreground"
              >
                <Shuffle className="w-3.5 h-3.5" /> Randomize
              </motion.button>
              <motion.button
                onClick={handleClear}
                disabled={isAnimating}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={snappyFluidSpring}
                className="py-2 px-3 neu-button text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center text-muted-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Right Pane: SVG Canvas & Diagnostics */}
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
                BST Visualizer Canvas
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Dynamic tree hierarchy displaying fluid spring transitions and node highlight trails
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Nodes</span>
                <span className="text-sm font-mono font-black" style={{ color: accentInfo.hex }}>
                  {nodesList.length}
                </span>
              </div>
              <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Active Key</span>
                <span className="text-sm font-mono font-black text-foreground">
                  {activeNode !== null ? activeNode : "None"}
                </span>
              </div>
            </div>
          </div>

          {/* SVG Tree Canvas with Neumorphic Nodes */}
          <div className="neu-inset p-2 sm:p-6 rounded-2xl flex items-center justify-center min-h-[360px] sm:min-h-[420px] overflow-x-auto relative">
            {nodesList.length > 0 ? (
              <svg viewBox="0 0 800 400" className="min-w-[550px] w-full max-w-[800px] h-auto">
                {/* Connecting Edges */}
                {edgesList.map((edge, i) => (
                  <motion.line
                    key={i}
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke="currentColor"
                    className="text-foreground/20 dark:text-white/20"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5 }}
                  />
                ))}

                {/* Nodes with Neumorphic badges */}
                {nodesList.map((node) => {
                  const isActive = activeNode === node.value;
                  const isVisited = visitedNodes.includes(node.value);

                  return (
                    <g key={node.value} transform={`translate(${node.x}, ${node.y})`}>
                      <motion.circle
                        r={22}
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
                        initial={{ scale: 0 }}
                        animate={{ scale: isActive ? 1.25 : 1 }}
                        transition={elasticFluidSpring}
                      />
                      <circle
                        r={22}
                        fill="none"
                        stroke={isActive ? accentInfo.hex : "currentColor"}
                        className={isActive ? "" : "text-foreground/30 dark:text-white/30"}
                        strokeWidth="2.5"
                      />
                      <text
                        textAnchor="middle"
                        dy="0.35em"
                        className={`text-xs font-mono font-black pointer-events-none ${
                          isActive
                            ? "fill-white"
                            : isVisited
                            ? "fill-white"
                            : "fill-foreground"
                        }`}
                      >
                        {node.value}
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="text-center py-16">
                <Binary className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-sm font-semibold text-muted-foreground">Tree is currently vacant.</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Use the Insert control or click Randomize to spawn BST nodes.
                </p>
              </div>
            )}
          </div>

          {/* Operation Status & Traversal Sequence Stream */}
          <div className="space-y-3">
            <div className="neu-inset p-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                  Console Feedback
                </span>
                <p className="text-xs font-mono font-medium text-foreground mt-0.5">
                  {statusMessage}
                </p>
              </div>
              {isAnimating && (
                <div
                  className="w-2.5 h-2.5 rounded-full animate-ping"
                  style={{ backgroundColor: accentInfo.hex }}
                />
              )}
            </div>

            {/* Traversal Output Tape */}
            {traversalResult.length > 0 && (
              <div className="neu-flat p-4 rounded-xl space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
                  {traversalType} Traversal Sequence ({traversalResult.length} elements)
                </span>
                <div className="flex flex-wrap gap-2 items-center">
                  {traversalResult.map((val, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={snappyFluidSpring}
                      className="neu-inset px-2.5 py-1 rounded-lg text-xs font-mono font-black flex items-center gap-1.5"
                    >
                      <span style={{ color: accentInfo.hex }}>{val}</span>
                      {idx < traversalResult.length - 1 && (
                        <ChevronRight className="w-2.5 h-2.5 text-muted-foreground/50" />
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Theoretical Big-O & Properties Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Average Search</span>
              <span className="text-base font-bold font-mono text-emerald-500">O(log n)</span>
              <p className="text-[11px] text-muted-foreground mt-1">Divides search space by half per hop on balanced tree.</p>
            </div>
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">Worst Case Search</span>
              <span className="text-base font-bold font-mono text-amber-500">O(n)</span>
              <p className="text-[11px] text-muted-foreground mt-1">Occurs when values inserted in monotonic order, forming a skewed linked list.</p>
            </div>
            <div className="neu-flat p-4 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-muted-foreground block">In-Order Property</span>
              <span className="text-base font-bold font-mono text-sky-500">Sorted Ascending</span>
              <p className="text-[11px] text-muted-foreground mt-1">Traversing Left-Root-Right always yields elements in strictly increasing order.</p>
            </div>
          </div>
        </motion.div>
      </div>
      <Toaster position="bottom-right" />
    </div>
  );
}
