"use client";

import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Paintbrush, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccent, AccentColor } from "@/lib/accent-theme";
import { fluidSpring, snappyFluidSpring } from "@/lib/fluid-physics";

interface ThemeControlsProps {
  className?: string;
  showLabels?: boolean;
}

export function ThemeControls({ className = "", showLabels = false }: ThemeControlsProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { accent, setAccent, accentInfo } = useAccent();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const paletteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);

    const handleClickOutside = (event: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(event.target as Node)) {
        setPaletteOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!mounted) {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <div className="w-9 h-9 rounded-xl neu-flat animate-pulse" />
        <div className="w-9 h-9 rounded-xl neu-flat animate-pulse" />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark" || theme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const accentOptions: { id: AccentColor; label: string; color: string }[] = [
    {
      id: "mono",
      label: isDark ? "Crisp White" : "Charcoal Black",
      color: isDark ? "#FFFFFF" : "#18181B",
    },
    { id: "blue", label: "Ocean Blue", color: "#3B82F6" },
    { id: "red", label: "Crimson Red", color: "#EF4444" },
    { id: "yellow", label: "Solar Yellow", color: "#EAB308" },
  ];

  return (
    <div className={`relative flex items-center gap-2.5 ${className}`}>
      {/* Light / Dark Mode Toggle Button */}
      <motion.button
        type="button"
        onClick={toggleTheme}
        whileHover={{ scale: 1.05, y: -1 }}
        whileTap={{ scale: 0.94, y: 1 }}
        transition={snappyFluidSpring}
        aria-label={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
        title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
        className="relative group p-2 sm:px-3 sm:py-2 rounded-xl neu-flat hover:neu-convex transition-all duration-300 flex items-center gap-2 text-foreground select-none"
      >
        <div className="relative w-5 h-5 flex items-center justify-center">
          <Sun
            className={`w-4 h-4 text-amber-500 absolute transition-all duration-500 transform ${
              isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
            }`}
          />
          <Moon
            className={`w-4 h-4 text-cyan-400 absolute transition-all duration-500 transform ${
              isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
            }`}
          />
        </div>
        {showLabels && (
          <span className="text-xs font-medium font-mono text-muted-foreground group-hover:text-foreground hidden sm:inline">
            {isDark ? "Dark" : "Light"}
          </span>
        )}
      </motion.button>

      {/* Paint Brush Icon Button for Secondary Colors */}
      <div className="relative" ref={paletteRef}>
        <motion.button
          type="button"
          onClick={() => setPaletteOpen(!paletteOpen)}
          whileHover={{ scale: 1.05, y: -1 }}
          whileTap={{ scale: 0.94, y: 1 }}
          transition={snappyFluidSpring}
          aria-label="Customize secondary accent color"
          title="Change secondary color (Crisp White / Charcoal Black, Ocean Blue, Crimson Red, Solar Yellow)"
          className={`relative group p-2 sm:px-3 sm:py-2 rounded-xl transition-all duration-300 flex items-center gap-2 select-none ${
            paletteOpen ? "neu-inset text-foreground" : "neu-flat hover:neu-convex text-foreground"
          }`}
        >
          <div className="relative flex items-center justify-center">
            <Paintbrush className="w-4 h-4 transition-transform group-hover:rotate-12 duration-300" style={{ color: accentInfo.hex }} />
            {/* Color Indicator Dot */}
            <span
              className="absolute -top-1 -right-1 w-2 h-2 rounded-full ring-2 ring-background transition-colors duration-300 border border-black/10 dark:border-white/20"
              style={{ backgroundColor: accentInfo.hex }}
            />
          </div>
          {showLabels && (
            <span className="text-xs font-medium font-mono text-muted-foreground group-hover:text-foreground hidden sm:inline whitespace-nowrap">
              {accentInfo.name}
            </span>
          )}
        </motion.button>

        {/* Floating Neumorphic Color Palette Dropdown */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 6 }}
              transition={fluidSpring}
              className="absolute right-0 mt-3 w-64 sm:w-72 p-3.5 rounded-2xl neu-card-elevated z-[9999] border border-white/20 dark:border-white/5"
            >
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-black/5 dark:border-white/10">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
                  Secondary Color
                </span>
                <span
                  className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase whitespace-nowrap"
                  style={{
                    backgroundColor: `${accentInfo.hex}22`,
                    color: accentInfo.hex === "#FFFFFF" ? "#E2E8F0" : accentInfo.hex,
                  }}
                >
                  {accentInfo.name}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {accentOptions.map((opt) => {
                  const isSelected = accent === opt.id;
                  const isLightCheck = opt.color === "#FFFFFF" || opt.color === "#EAB308";
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAccent(opt.id);
                        setPaletteOpen(false);
                      }}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      className={`flex items-center gap-2 p-2 rounded-xl text-left transition-all duration-200 ${
                        isSelected ? "neu-inset font-bold" : "neu-flat hover:neu-convex font-medium"
                      }`}
                    >
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center shadow-sm shrink-0 transition-transform duration-300 border border-black/10 dark:border-white/20"
                        style={{ backgroundColor: opt.color }}
                      >
                        {isSelected && (
                          <Check
                            className={`w-2.5 h-2.5 stroke-[3] ${
                              isLightCheck ? "text-neutral-950" : "text-white"
                            }`}
                          />
                        )}
                      </div>
                      <span className="text-xs text-foreground whitespace-nowrap font-medium">
                        {opt.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-3 pt-2 text-[10px] text-muted-foreground font-mono text-center border-t border-black/5 dark:border-white/5">
                Palette: {isDark ? "Crisp White" : "Charcoal Black"}, Blue, Red, Yellow
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
