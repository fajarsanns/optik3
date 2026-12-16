"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1];

export default function IntroReveal({ active = true, onReveal, onComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const [isReleasing, setIsReleasing] = useState(false);
  const [isDone, setIsDone] = useState(!active);

  const revealedRef = useRef(false);
  const completedRef = useRef(false);

  const triggerReveal = () => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setIsReleasing(true);
    onReveal?.();
  };

  const triggerComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    triggerReveal();
    setIsDone(true);
    onComplete?.();
  };

  useEffect(() => {
    if (!active) {
      triggerComplete();
      return;
    }

    if (prefersReducedMotion) {
      triggerComplete();
      return;
    }

    // Trigger Hero + Navbar smooth reveal right as the navy box reaches full size
    const revealTimer = setTimeout(() => {
      triggerReveal();
    }, 820);

    // Fail-safe cleanup so overlay never blocks interaction even if tab was backgrounded
    const fallbackDoneTimer = setTimeout(() => {
      triggerComplete();
    }, 1500);

    return () => {
      clearTimeout(revealTimer);
      clearTimeout(fallbackDoneTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, prefersReducedMotion]);

  if (!active || isDone) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{
        duration: 0.28,
        delay: 0.88,
        ease: EASE_EDITORIAL,
      }}
      onAnimationComplete={triggerComplete}
      className={cn(
        "fixed inset-0 z-[60] flex items-center justify-center bg-[#F7F8FA] overflow-hidden",
        isReleasing && "pointer-events-none"
      )}
    >
      {/* Expanding Kejora Navy Rounded Card (scale: 0.35 -> 1) */}
      <motion.div
        initial={{ scale: 0.35, opacity: 1, borderRadius: "68px" }}
        animate={{ scale: 1, opacity: 1, borderRadius: "0px" }}
        transition={{
          duration: 0.92,
          delay: 0.1,
          ease: EASE_EDITORIAL,
        }}
        style={{
          backgroundColor: "#10233E",
          backgroundImage:
            "radial-gradient(ellipse 60% 55% at 74% 48%, rgba(59, 91, 138, 0.28) 0%, rgba(16, 35, 62, 0) 70%), linear-gradient(135deg, #0B172A 0%, #10233E 55%, #132B4C 100%)",
        }}
        className="h-full w-full rounded-3xl shadow-[0_28px_80px_rgba(16,35,62,0.24)] will-change-transform"
      />

      {/* Minimalist Centered Brand Mark (crisp vector layer, dissolves as box merges into Hero) */}
      <motion.div
        initial={{ opacity: 1, y: 0, scale: 1 }}
        animate={{ opacity: 0, y: -8, scale: 1.04 }}
        transition={{
          duration: 0.3,
          delay: 0.46,
          ease: EASE_EDITORIAL,
        }}
        className="pointer-events-none absolute inset-0 z-10 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-white will-change-transform"
      >
        <span className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/25 backdrop-blur-sm">
          <Image
            src="/kejora-logo-icon-dark.svg"
            alt="Kejora Optik"
            width={24}
            height={24}
            priority
            className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 object-contain"
          />
        </span>
        <span className="font-display-editorial text-[13px] sm:text-[20px] font-extrabold tracking-[-0.025em] text-white">
          Kejora Optik
        </span>
      </motion.div>
    </motion.div>
  );
}
