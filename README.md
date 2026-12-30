# AlgoLens 🔍

**AlgoLens** is an interactive, modern web platform engineered to help students, competitive programmers, and software engineers visualize, inspect, and master **Data Structures and Algorithms (DSA)** through step-by-step animations, real-time controls, and in-depth algorithmic analyses.

---

## 🚀 Tech Stack & Dependency Breakdown

AlgoLens is powered by a modern, type-safe frontend stack built on Next.js 14 and Tailwind CSS, optimized for fluid interactive state visualizations:

### Core Framework & Runtime
- **[Next.js 14.2.35 (App Router)](https://nextjs.org)**:
  - *Role*: Full-stack React framework providing hybrid static and dynamic rendering.
  - *Why it's used*: Leverages the App Router (`app/`) for intuitive nested routing, server-rendered layouts, zero-config code splitting, and `next/font` for zero-layout-shift font optimization.
- **[React 18.3.1](https://react.dev)**:
  - *Role*: Declarative UI library.
  - *Why it's used*: Enables isolated state management for visualization nodes, pointers, step histories, and playback controls.
- **[TypeScript 5.9.3](https://www.typescriptlang.org)**:
  - *Role*: Strongly typed programming language.
  - *Why it's used*: Enforces strict type boundaries for data structures (e.g. tree nodes, graph adjacency lists, heap arrays, pointer models), drastically reducing runtime state bugs during visual execution.

### Styling & Design System
- **[Tailwind CSS 3.4.19](https://tailwindcss.com)**:
  - *Role*: Utility-first CSS styling engine.
  - *Why it's used*: Fast development cycle with electric cyber dark-mode aesthetics, responsive layouts, and fluid transitions.
- **[Tailwind CSS Animate 1.0.7](https://github.com/jamiebuilds/tailwindcss-animate)** & **[PostCSS 8.4.47](https://postcss.org)**:
  - *Role*: Animation utilities and CSS post-processing pipeline.
- **[Radix UI Primitives](https://www.radix-ui.com)** (`@radix-ui/react-dropdown-menu 2.1.24`, `@radix-ui/react-slot 1.3.3`, `@radix-ui/react-icons 1.3.2`):
  - *Role*: Headless, unstyled accessible components (shadcn/ui foundation).
  - *Why it's used*: Provides accessible keyboard navigation, ARIA semantics, and focus management for interactive dropdowns, dialogs, and controls.
- **[class-variance-authority (CVA) 0.7.1](https://cva.style/docs)**, **[clsx 2.1.1](https://github.com/lukeed/clsx)** & **[tailwind-merge 2.6.1](https://github.com/dcastil/tailwind-merge)**:
  - *Why it's used*: Construct robust, conflict-free dynamic className strings for reusable UI component states.
- **[next-themes 0.4.6](https://github.com/pacocoursey/next-themes)**:
  - *Role*: System and manual theme management without flash-of-unauthenticated-theme (FOUT).

### Motion & Visual Effects
- **[Framer Motion 11.18.2](https://www.framer.com/motion/)**:
  - *Role*: Production-ready physics and layout animation engine for React.
  - *Why it's used*: Powers seamless visual state transitions: sliding tickers, node swaps, pointer movements, tree expansions, and stack/queue pushes and pops.

### Networking & Client Utilities
- **[Axios 1.8.2](https://axios-http.com)**:
  - *Why it's used*: Clean, reliable HTTP client for interacting with client-side utility services.

### Code Presentation, Feedback & Icons
- **[React Markdown 10.1.0](https://github.com/remarkjs/react-markdown)**:
  - *Why it's used*: Renders formatted algorithmic notes, explanations, and complexity analyses directly inside educational and walkthrough panels.
- **[Highlight.js 11.12.0](https://highlightjs.org)**:
  - *Why it's used*: Multi-language syntax highlighting for algorithm code implementations.
- **[Sonner 1.7.4](https://sonner.emilkowal.ski/)**:
  - *Why it's used*: Toast notifications for alerts, warnings, and user feedback.
- **Icon Libraries**:
  - **[Lucide React 1.49.0](https://lucide.dev)**, **[React Icons 5.7.0](https://react-icons.github.io/react-icons/)**, and **[Heroicons 2.2.0](https://heroicons.com)** for playback buttons (play, pause, step-forward, reset), navigation, and control toggles.

---

## 📂 Visualizations Available in AlgoLens

- **Sorting Algorithms**: Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort, Heap Sort, Shell Sort, Radix Sort, Counting Sort, Bucket Sort, TimSort, Bogo Sort, and more.
- **Searching Algorithms**: Linear Search, Sentinel Linear Search, Binary Search, Meta Binary Search, Ternary Search, Jump Search, Interpolation Search, Exponential Search, Fibonacci Search.
- **Linear Data Structures**: Arrays, Singly & Doubly Linked Lists, Stacks, Queues.
- **Non-Linear Data Structures & Trees**: Binary Trees, Binary Search Trees (BST), Tree Traversals (In-order, Pre-order, Post-order, Level-order).
- **Graph Algorithms**: Breadth-First Search (BFS), Depth-First Search (DFS), Shortest Path (Dijkstra).
- **Advanced Problem Solving**: Recursion Call Stack Visualizer, Dynamic Programming Tabulation & Memoization grids.

---

## 💡 Recommended Future Features for AlgoLens

Here are impactful features that can take AlgoLens to the next level:

### 1. 🔀 Algorithm Race / Comparison Mode (Dual Visualizer)
- **Concept**: Split-screen view allowing users to execute two different algorithms on the exact same dataset simultaneously (e.g., QuickSort vs. MergeSort, or BFS vs. DFS).
- **Benefit**: Visually demonstrates why algorithm efficiency matters, displaying live metrics side-by-side: comparison counter, swap counter, memory footprint, and elapsed time.

### 2. 📝 Synchronized Pseudocode & Line-by-Line Execution Tracker
- **Concept**: Display the algorithm's pseudocode (or C++ / Java / Python / JavaScript) side-by-side with the animation canvas, automatically highlighting the exact line being executed at each tick.
- **Benefit**: Bridges the gap between abstract visual animations and concrete programming code.

### 3. 🎯 Step-by-Step "What Happens Next?" Interactive Quiz Mode
- **Concept**: Pause execution midway and challenge the learner to click on the next element to be swapped or traversed before continuing.
- **Benefit**: Transforms passive viewing into active learning, boosting retention for exams and technical interviews.

### 4. 🎛️ Custom Input Builder & Preset Edge-Case Library
- **Concept**: An intuitive modal allowing users to enter custom inputs, upload JSON/CSV datasets, or pick from classic edge-case presets:
  - *Sorted*, *Reverse Sorted*, *All Duplicates*, *Nearly Sorted*, *Random*.
  - Graph presets: *Dense*, *Sparse*, *Cyclic*, *Bipartite*, *Disconnected*.
  - Tree presets: *Skewed (Degenerate)*, *Full*, *Complete*, *Balanced*.

### 5. 🔊 Algorithm Sonification (Audio Feedback)
- **Concept**: Generate audio frequencies mapped to node/element values during comparisons and swaps using the Web Audio API.
- **Benefit**: Creates an engaging multi-sensory experience that lets learners hear the rhythm and patterns of different algorithms.

### 6. ⏱️ Call-Stack & Recursion Tree 2D/3D Inspector
- **Concept**: An interactive visual stack frame inspector for recursive algorithms (e.g., Tower of Hanoi, N-Queens, Fibonacci, MergeSort).
- **Benefit**: Demystifies recursion and backtracking by showing activation records, base-case returns, and memory allocation in real time.

### 7. 📤 Shareable Visualization State & Export
- **Concept**: Encode the current algorithm, custom array/graph, and playback step into a shareable URL query string, or export visual walkthroughs as GIFs/SVGs for revision notes.

---

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a font family for Vercel.

---

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

---

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## ⚡ Bespoke Interactive Workspace & Tactile UI (v2.4)

AlgoLens features a bespoke, tactile developer workspace engineered for deep intuition cracking:

### 1. Tactile Interactive Hero Engine
- **Embedded Pointer Mini-Visualizer**: A functional sorting kernel integrated directly in the viewport with live pointer markers (`i`, `j`), comparison counters, atomic swap tallies, and potentiometer speed regulation.
- **Dynamic State Badges**: State pills (`IDLE`, `CMP`, `SWAP`, `DONE`) featuring spring-animated scale physics and context glows.
- **Web Audio Haptic Synthesis**: Integrated oscillator synthesis generating pitch-mapped acoustic feedback on comparisons and dual-transient mechanical switch clicks.

### 2. Interactive Hardware Sandbox
- **Pointer Array Engine**: Interactive two-pointer target sum and partition simulator featuring live hardware register dumps (`REG_0`, `REG_1`, `ACC_SUM`), assembly instruction highlight (`CMP`, `JL`, `JG`), and instant preset datasets.
- **Recursion Call Stack Simulator**: Physical LIFO activation frame push/pop simulator modeling stack frame addresses (`0x7FFE...`), parameter bindings, and stack unwinding mechanics.

### 3. Algorithm Race Mode (`/algorithm-race`)
- **Split-Screen Dual Visualizer**: Execute two algorithms (e.g., QuickSort vs MergeSort, or BFS vs Dijkstra) head-to-head on the exact same randomized seed.
- **Real-Time Synchronized Performance HUD**: Live side-by-side comparison counters, swap metrics, frame latency, and audio sonification.

### 4. Under the Hood & Live Telemetry
- **Continuous 60 FPS Target**: Spring physics (`damping: 24, stiffness: 280`) synchronized with `requestAnimationFrame`.
- **Client In-Memory VM**: Algorithms run as TypeScript generator state machines with pre-computed step arrays for zero-latency frame scrubbing.

---

## 👤 Author & Maintainer

**AlgoLens** is authored and maintained by:

- **Mohammed Saquib Sadiq**
  - Role: Project Creator & Lead Maintainer
  - Repository: [github.com/saquibsadiq/algolens](https://github.com/saquibsadiq/algolens)

---

## 📄 License & Credits

Distributed under the MIT License. Built with Next.js, Tailwind CSS, Framer Motion, and Lucide Icons.

