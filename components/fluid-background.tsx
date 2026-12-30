"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAccent } from "@/lib/accent-theme";

export function FluidBackground() {
  const { accentInfo } = useAccent();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Damped mouse position tracking for fluid physics
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 40,
        y: (e.clientY / window.innerHeight - 0.5) * 40,
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* Primary Ambient Liquid Blob */}
      <motion.div
        animate={{
          x: mousePos.x * 1.5,
          y: mousePos.y * 1.5,
        }}
        transition={{ type: "spring", damping: 30, stiffness: 60 }}
        className="absolute -top-32 -left-32 w-[34rem] h-[34rem] rounded-full blur-[140px] opacity-25 dark:opacity-20 transition-colors duration-700"
        style={{ backgroundColor: accentInfo.hex }}
      />

      {/* Secondary Viscous Liquid Blob */}
      <motion.div
        animate={{
          x: -mousePos.x * 1.2,
          y: -mousePos.y * 1.2,
        }}
        transition={{ type: "spring", damping: 35, stiffness: 50 }}
        className="absolute top-1/3 -right-32 w-[32rem] h-[32rem] rounded-full blur-[150px] opacity-20 dark:opacity-15 transition-colors duration-700"
        style={{ backgroundColor: accentInfo.hex }}
      />

      {/* Deep Tertiary Fluid Pool */}
      <motion.div
        animate={{
          x: mousePos.x * 0.8,
          y: mousePos.y * 0.8,
        }}
        transition={{ type: "spring", damping: 40, stiffness: 40 }}
        className="absolute bottom-10 left-1/4 w-[28rem] h-[28rem] rounded-full blur-[160px] opacity-15 dark:opacity-10 transition-colors duration-700"
        style={{ backgroundColor: accentInfo.hex }}
      />

      {/* Subtle Neumorphic Light Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background/80" />
    </div>
  );
}
