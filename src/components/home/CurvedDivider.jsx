"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

// Both paths share identical structure so Framer Motion can interpolate them.
// The filled area (colour `to`) lies below the edge curve.
const CURVE_UP = "M0 80 L0 56 Q720 -8 1440 56 L1440 80 Z"; // dome (center higher)
const CURVE_DOWN = "M0 80 L0 8 Q720 88 1440 8 L1440 80 Z"; // sag (center lower)

/**
 * Full-width SVG curved divider whose curvature morphs smoothly with scroll inertia.
 */
export default function CurvedDivider({
  from = "#10233E",
  to = "#F7F8FA",
  reverse = false,
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 120,
  });

  const d = useTransform(
    smoothProgress,
    [0, 1],
    reverse ? [CURVE_DOWN, CURVE_UP] : [CURVE_UP, CURVE_DOWN]
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{ backgroundColor: from }}
      className="relative -mb-px w-full overflow-hidden leading-none will-change-transform"
    >
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-12 w-full sm:h-16 lg:h-20"
      >
        <motion.path d={d} fill={to} />
      </svg>
    </div>
  );
}
