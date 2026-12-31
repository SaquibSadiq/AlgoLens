# AlgoLens

**AlgoLens** is an interactive, modern web platform built to help students, competitive programmers, and software engineers visualize, inspect, and master **Data Structures and Algorithms (DSA)** through step-by-step animations, tactile neumorphic UI controls, fluid physics visuals, and side-by-side performance comparisons.

---

## Key Features

### Interactive Visualizations
- **Sorting Algorithms** (`/learn/sorting-algorithms`): Bubble, Selection, Insertion, Merge, Quick, Heap, Shell, Radix, Counting, Bucket, TimSort, Bogo Sort, and more.
- **Searching Algorithms** (`/learn/searching-algorithms`): Linear, Sentinel Linear, Binary, Meta Binary, Ternary, Jump, Interpolation, Exponential, and Fibonacci Search.
- **Linear Data Structures**: Singly & Doubly Linked Lists (`/learn/linked-list`), Stacks (`/learn/stack`), and Queues (`/learn/queue`).
- **Trees & Non-Linear Structures** (`/learn/trees`): Binary Trees, Binary Search Trees (BST), and traversals (In-order, Pre-order, Post-order, Level-order).
- **Graph Algorithms** (`/learn/graphs`): Breadth-First Search (BFS), Depth-First Search (DFS), and Dijkstra's Shortest Path.
- **Advanced Problem Solving**: Recursion Call Stack Visualizer (`/learn/recursion`) and Dynamic Programming Tabulation/Memoization grids (`/learn/dynamic-programming`).

### Algorithm Race Mode (`/algorithm-race`)
- **Split-Screen Dual Visualizer**: Run two sorting or pathfinding algorithms head-to-head on the same dataset or grid simultaneously.
- **Live Synchronized Metrics**: Real-time comparison counters, swap/step tallies, and elapsed progress side-by-side.
- **Web Audio Sonification**: Pitch-mapped oscillator feedback during comparisons and swaps.

### Tactile Neumorphic UI & Fluid Physics
- **Neumorphic Design System**: Soft-shadow cards, recessed wells, and tactile navigation (`components/neumorphic-nav.tsx`).
- **Interactive Fluid Background**: Physics-driven canvas backdrop (`components/fluid-background.tsx`, `lib/fluid-physics.ts`).
- **Light/Dark Mode & Accent Themes**: Flash-free theme switching via `next-themes` paired with customizable accent colors (`lib/accent-theme.tsx`, `components/theme-controls.tsx`).
- **Landing Workspace**: Embedded hero pointer mini-visualizer, interactive playground sandbox (two-pointer array engine & call-stack simulator), race callout, and live telemetry specs.

---

## Tech Stack

### Core Framework & Language
- **[Next.js 14.2.35 (App Router)](https://nextjs.org)** — Hybrid static/dynamic React framework with nested routing and `next/font` (Geist).
- **[React 18.3.1](https://react.dev)** — Declarative UI and isolated visualization state management.
- **[TypeScript 5.9.3](https://www.typescriptlang.org)** — Type-safe data structure and algorithm state models.

### Styling, Themes & UI Primitives
- **[Tailwind CSS 3.4.19](https://tailwindcss.com)**, **tailwindcss-animate**, and **PostCSS 8.4.47**.
- **[Radix UI Primitives](https://www.radix-ui.com)** (`@radix-ui/react-dropdown-menu`, `@radix-ui/react-slot`, `@radix-ui/react-icons`) + **CVA**, **clsx**, and **tailwind-merge**.
- **[next-themes 0.4.6](https://github.com/pacocoursey/next-themes)** — Light/dark theme management with custom accent theme context.

### Motion, Code Display & Utilities
- **[Framer Motion 11.18.2](https://www.framer.com/motion/)** — Spring physics and smooth layout/state transitions.
- **[React Markdown 10.1.0](https://github.com/remarkjs/react-markdown)** & **[Highlight.js 11.12.0](https://highlightjs.org)** — Formatted notes and multi-language syntax highlighting.
- **[Sonner 1.7.4](https://sonner.emilkowal.ski/)** — Toast notifications.
- **[Lucide React](https://lucide.dev)**, **[React Icons](https://react-icons.github.io/react-icons/)**, and **[Heroicons](https://heroicons.com)** — UI and playback iconography.
- **[Axios 1.8.2](https://axios-http.com)** — HTTP client utility.

---

## Project Structure

```text
├── app/
│   ├── algorithm-race/        # Dual sorting & pathfinding race engine and UI
│   ├── race/                  # Race route redirect/entry
│   ├── get-started/           # Onboarding & topic hub
│   ├── learn/                 # DSA visualizer pages (sorting, searching, lists, stacks,
│   │                          # queues, trees, graphs, recursion, dynamic-programming)
│   ├── fonts/                 # Geist VF & Geist Mono VF fonts
│   ├── globals.css            # Design tokens & neumorphic styling
│   ├── layout.tsx             # Root layout, theme & accent providers
│   └── page.tsx               # Landing page
├── components/
│   ├── landing/               # Hero visualizer, sandbox, race callout, telemetry specs
│   ├── ui/                    # Reusable Radix/shadcn UI primitives
│   ├── fluid-background.tsx   # Interactive fluid physics canvas
│   ├── neumorphic-nav.tsx     # Floating tactile navigation bar
│   ├── theme-controls.tsx     # Theme & accent switcher controls
│   ├── theme-provider.tsx     # next-themes wrapper
│   └── theme-toggler.tsx      # Dark/light toggle
├── lib/
│   ├── accent-theme.tsx       # Dynamic accent color provider
│   ├── fluid-physics.ts       # Fluid simulation engine
│   ├── sound.ts               # Web Audio API synthesis & haptic clicks
│   └── utils.ts               # Class merging helpers
├── public/                    # Icons, SVG mark, and multi-language code snippets
└── misc-scripts/              # Utility scripts (e.g. complexity-gen.py)
```

---

## Project Documentation

The following design, specification, and module artifacts are included in the repository root:

- [`AlgoLens_SRS_v3.0_Final.pdf`](./AlgoLens_SRS_v3.0_Final.pdf) — Final Software Requirements Specification (v3.0)
- [`AlgoLens_SRS_Updated.pdf`](./AlgoLens_SRS_Updated.pdf) — Updated Software Requirements Specification
- [`AlgoLens_Component_Design.pdf`](./AlgoLens_Component_Design.pdf) — Detailed Component Design Document
- [`Artifacts_AlgoLens_Module2_With_Team.pdf`](./Artifacts_AlgoLens_Module2_With_Team.pdf) — Module 2 Artifacts (with team details)
- [`Artifacts_AlgoLens_Module2.pdf`](./Artifacts_AlgoLens_Module2.pdf) — Module 2 Artifacts

---

## Getting Started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm start` | Run the production server |
| `npm run lint` | Run ESLint checks |

---

## Planned Roadmap

- **Synchronized Pseudocode Tracker**: Side-by-side line highlighting across C++, Java, Python, and JavaScript implementations during playback.
- **"What Happens Next?" Quiz Mode**: Pause mid-execution to prompt learners for the next swap or traversal step.
- **Custom Input Builder & Edge-Case Presets**: Save/load custom datasets (sorted, reverse, nearly sorted, cyclic/bipartite graphs, skewed trees).
- **Shareable Visualization URLs & Export**: Encode algorithm state in query strings and export walkthroughs.

---

## Author & Maintainer

- **Mohammed Saquib Sadiq** ([@SaquibSadiq](https://github.com/SaquibSadiq)) — Project Creator & Lead Maintainer
- Repository: [github.com/SaquibSadiq/AlgoLens](https://github.com/SaquibSadiq/AlgoLens)

## Contributors

- **Mohammed Saquib Sadiq** — [@SaquibSadiq](https://github.com/SaquibSadiq)
- **Rohin Nandan** — [@rohinnandan30n](https://github.com/rohinnandan30n)
- **Navneet Sugara** — [@Navneet-017](https://github.com/Navneet-017)
- **Mohammad Moiz Salwati** — [@moiz-on-git](https://github.com/moiz-on-git)

## License

Distributed under the [**MIT License**](./LICENSE).
