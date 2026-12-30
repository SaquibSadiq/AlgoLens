import { Transition, Variants } from "framer-motion";

/**
 * Fluid spring physics configurations mimicking hydrodynamic behavior
 */
export const fluidSpring: Transition = {
  type: "spring",
  stiffness: 280,
  damping: 18,
  mass: 0.8,
};

export const viscousSpring: Transition = {
  type: "spring",
  stiffness: 160,
  damping: 22,
  mass: 1.2,
};

export const snappyFluidSpring: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 24,
  mass: 0.6,
};

export const elasticFluidSpring: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 15,
  mass: 0.5,
};

/**
 * Fluid hover and tap motion variants for neumorphic interactive elements
 */
export const fluidButtonVariants: Variants = {
  idle: {
    scale: 1,
    y: 0,
    transition: fluidSpring,
  },
  hover: {
    scale: 1.03,
    y: -2,
    transition: snappyFluidSpring,
  },
  tap: {
    scale: 0.96,
    y: 1,
    transition: elasticFluidSpring,
  },
};

export const fluidCardVariants: Variants = {
  idle: {
    scale: 1,
    y: 0,
    transition: viscousSpring,
  },
  hover: {
    scale: 1.015,
    y: -4,
    transition: fluidSpring,
  },
};

/**
 * Fluid squish & stretch keyframes for moving sorting/searching bars
 */
export const fluidBarAnimation = (isActive: boolean, isSorted: boolean) => {
  if (isActive) {
    return {
      scaleY: [1, 1.12, 0.96, 1.04, 1],
      scaleX: [1, 0.92, 1.06, 0.98, 1],
      transition: {
        duration: 0.45,
        ease: "easeInOut",
      },
    };
  }
  if (isSorted) {
    return {
      scaleY: [1, 1.06, 1],
      scaleX: [1, 0.96, 1],
      transition: {
        duration: 0.35,
        ease: "easeOut",
      },
    };
  }
  return {
    scaleY: 1,
    scaleX: 1,
    transition: fluidSpring,
  };
};
