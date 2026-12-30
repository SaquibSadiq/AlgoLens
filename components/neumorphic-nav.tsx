"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Code2, ArrowLeft, Swords } from "lucide-react";
import { ThemeControls } from "@/components/theme-controls";
import { useAccent } from "@/lib/accent-theme";
import { snappyFluidSpring } from "@/lib/fluid-physics";

interface NeumorphicNavProps {
  currentTitle?: string;
  category?: string;
  backHref?: string;
  backLabel?: string;
}

export function NeumorphicNav({
  currentTitle,
  category,
  backHref,
  backLabel,
}: NeumorphicNavProps) {
  const pathname = usePathname();
  const { accentInfo } = useAccent();

  const isSubpage = backHref || pathname !== "/";

  return (
    <header className="relative z-50 max-w-7xl mx-auto px-3 sm:px-6 pt-4 sm:pt-5 pb-3">
      <nav className="flex items-center justify-between px-3 sm:px-6 py-2.5 sm:py-3 rounded-2xl neu-flat border border-white/20 dark:border-white/5 transition-all duration-300">
        {/* Left Section: Back button or Logo */}
        <div className="flex items-center space-x-2 sm:space-x-4 min-w-0">
          {isSubpage ? (
            <Link
              href={backHref || "/get-started"}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl neu-flat hover:neu-convex transition-all text-xs font-mono text-muted-foreground hover:text-foreground shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} />
              <span className="hidden sm:inline">{backLabel || "Back to Modules"}</span>
              <span className="sm:hidden">Back</span>
            </Link>
          ) : (
            <Link href="/" className="flex items-center space-x-2 sm:space-x-2.5 group shrink-0">
              <motion.div
                whileHover={{ rotate: 12, scale: 1.08 }}
                transition={snappyFluidSpring}
                className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center shadow-inner shrink-0"
              >
                <Code2 className="w-4 h-4" style={{ color: accentInfo.hex }} />
              </motion.div>
              <div className="flex items-baseline space-x-1.5">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-foreground">
                  AlgoLens
                </span>
                <span
                  className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.2 rounded-md font-bold uppercase"
                  style={{
                    backgroundColor: `${accentInfo.hex}22`,
                    color: accentInfo.hex,
                  }}
                >
                  Neumorphic
                </span>
              </div>
            </Link>
          )}

          {currentTitle && (
            <div className="hidden md:flex items-center space-x-2 text-xs font-mono text-muted-foreground border-l border-border pl-3">
              {category && <span className="text-muted-foreground/70">{category} /</span>}
              <span className="font-semibold text-foreground truncate max-w-[200px]">{currentTitle}</span>
            </div>
          )}
        </div>

        {/* Center Section: Quick navigation pills (on desktop) */}
        {!isSubpage && (
          <div className="hidden lg:flex items-center space-x-2 text-xs font-medium">
            <Link
              href="/learn/sorting-algorithms"
              className={`px-3 py-1.5 rounded-xl transition-all ${
                pathname.includes("sorting") ? "neu-inset font-bold text-foreground" : "neu-flat hover:neu-convex text-muted-foreground hover:text-foreground"
              }`}
            >
              Sorting
            </Link>
            <Link
              href="/learn/searching-algorithms"
              className={`px-3 py-1.5 rounded-xl transition-all ${
                pathname.includes("searching") ? "neu-inset font-bold text-foreground" : "neu-flat hover:neu-convex text-muted-foreground hover:text-foreground"
              }`}
            >
              Searching
            </Link>
            <Link
              href="/learn/linked-list"
              className={`px-3 py-1.5 rounded-xl transition-all ${
                pathname.includes("linked-list") ? "neu-inset font-bold text-foreground" : "neu-flat hover:neu-convex text-muted-foreground hover:text-foreground"
              }`}
            >
              Linked List
            </Link>
            <Link
              href="/algorithm-race"
              className="px-3 py-1.5 rounded-xl neu-flat hover:neu-convex text-muted-foreground hover:text-foreground flex items-center space-x-1.5"
            >
              <Swords className="w-3.5 h-3.5" style={{ color: accentInfo.hex }} />
              <span>Race Arena</span>
            </Link>
          </div>
        )}

        {/* Right Section: Theme & Accent Color Controls */}
        <div className="flex items-center space-x-3">
          <ThemeControls showLabels />

          {pathname === "/" && (
            <Link
              href="/get-started"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold neu-button-accent"
            >
              <span>Explore Labs</span>
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

export default NeumorphicNav;
