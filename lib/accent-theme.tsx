"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useTheme } from "next-themes";

export type AccentColor = "mono" | "blue" | "red" | "yellow";

export interface AccentConfig {
  name: string;
  hex: string;
  hoverHex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  gradientClass: string;
  glowStyle: string;
}

interface AccentContextType {
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
  accentInfo: AccentConfig;
  nextAccent: {
    color: AccentColor;
    info: AccentConfig;
  };
  mounted: boolean;
}

export const ACCENT_ORDER: AccentColor[] = ["mono", "blue", "red", "yellow"];

export const BASE_ACCENT_CONFIGS: Record<"blue" | "red" | "yellow", AccentConfig> = {
  blue: {
    name: "Ocean Blue",
    hex: "#3B82F6",
    hoverHex: "#2563EB",
    bgClass: "bg-blue-500",
    borderClass: "border-blue-500",
    textClass: "text-blue-500 dark:text-blue-400",
    gradientClass: "from-blue-600 to-cyan-500",
    glowStyle: "rgba(59, 130, 246, 0.4)",
  },
  red: {
    name: "Crimson Red",
    hex: "#EF4444",
    hoverHex: "#DC2626",
    bgClass: "bg-red-500",
    borderClass: "border-red-500",
    textClass: "text-red-500 dark:text-red-400",
    gradientClass: "from-red-600 to-rose-500",
    glowStyle: "rgba(239, 68, 68, 0.4)",
  },
  yellow: {
    name: "Solar Yellow",
    hex: "#EAB308",
    hoverHex: "#CA8A04",
    bgClass: "bg-amber-500",
    borderClass: "border-amber-500",
    textClass: "text-amber-500 dark:text-amber-400",
    gradientClass: "from-amber-500 to-yellow-400",
    glowStyle: "rgba(234, 179, 8, 0.4)",
  },
};

export function getAccentConfig(color: AccentColor, isDark: boolean = true): AccentConfig {
  if (color === "mono") {
    if (isDark) {
      return {
        name: "Crisp White",
        hex: "#FFFFFF",
        hoverHex: "#F4F4F5",
        bgClass: "bg-white text-neutral-900",
        borderClass: "border-white",
        textClass: "text-white",
        gradientClass: "from-white to-neutral-200",
        glowStyle: "rgba(255, 255, 255, 0.45)",
      };
    } else {
      return {
        name: "Charcoal Black",
        hex: "#18181B",
        hoverHex: "#27272A",
        bgClass: "bg-neutral-900 text-white",
        borderClass: "border-neutral-900",
        textClass: "text-neutral-900 dark:text-white",
        gradientClass: "from-neutral-900 to-neutral-700",
        glowStyle: "rgba(24, 24, 27, 0.35)",
      };
    }
  }
  return BASE_ACCENT_CONFIGS[color];
}

export function getNextAccent(current: AccentColor, isDark: boolean = true): {
  color: AccentColor;
  info: AccentConfig;
} {
  const idx = ACCENT_ORDER.indexOf(current);
  const nextColor = idx >= 0 ? ACCENT_ORDER[(idx + 1) % ACCENT_ORDER.length] : ACCENT_ORDER[0];
  return {
    color: nextColor,
    info: getAccentConfig(nextColor, isDark),
  };
}

export const ACCENT_CONFIGS: Record<AccentColor, AccentConfig> = {
  mono: getAccentConfig("mono", true),
  blue: BASE_ACCENT_CONFIGS.blue,
  red: BASE_ACCENT_CONFIGS.red,
  yellow: BASE_ACCENT_CONFIGS.yellow,
};

const AccentContext = createContext<AccentContextType>({
  accent: "mono",
  setAccent: () => {},
  accentInfo: getAccentConfig("mono", true),
  nextAccent: {
    color: "blue",
    info: BASE_ACCENT_CONFIGS.blue,
  },
  mounted: false,
});

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const { theme, resolvedTheme } = useTheme();
  const [accent, setAccentState] = useState<AccentColor>("mono");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("algolens-accent") as AccentColor | null;
        if (saved && (saved === "mono" || saved === "blue" || saved === "red" || saved === "yellow")) {
          setAccentState(saved);
          document.documentElement.setAttribute("data-accent", saved);
        } else {
          setAccentState("mono");
          document.documentElement.setAttribute("data-accent", "mono");
        }
      } catch {
        document.documentElement.setAttribute("data-accent", "mono");
      }
    }
  }, []);

  const setAccent = (newAccent: AccentColor) => {
    setAccentState(newAccent);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("algolens-accent", newAccent);
        document.documentElement.setAttribute("data-accent", newAccent);
      } catch {
        // Safe fallback for restricted storage environments
      }
    }
  };

  const isDark = mounted ? (resolvedTheme === "dark" || theme === "dark") : true;
  const accentInfo = getAccentConfig(accent, isDark);
  const nextAccent = getNextAccent(accent, isDark);

  return (
    <AccentContext.Provider value={{ accent, setAccent, accentInfo, nextAccent, mounted }}>
      {children}
    </AccentContext.Provider>
  );
}

export function useAccent() {
  return useContext(AccentContext);
}
