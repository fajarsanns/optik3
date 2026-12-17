"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowRight, Box, Move3d, ScanFace } from "lucide-react";
import { preloadGlassesModel } from "@/components/try-on/GlassesModel3D";
import { cn, SPRING_TRANSITION } from "@/lib/utils";

const InteractiveEyewearStage = dynamic(
  () => import("@/components/three/InteractiveEyewearStage"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex items-center gap-2.5 rounded-full bg-white/15 px-4 py-2 text-[12px] font-semibold text-white backdrop-blur-md border border-white/20">
          <span className="h-2 w-2 animate-ping rounded-full bg-[#CBD5E1]" />
          <span>Memuat Objek 3D Studio...</span>
        </div>
      </div>
    ),
  }
);

export default function EditorialHero({
  featuredFrames = [],
  onScrollCatalog,
  onOpen3DModal,
  onOpenTryOn,
  isRevealed = true,
}) {
  const heroRef = useRef(null);
  const isHeroInView = useInView(heroRef, { amount: 0.05 });
  const [activeIdx, setActiveIdx] = useState(0);

  const heroFrames = featuredFrames.slice(0, 4);
  const currentFrame = heroFrames[activeIdx] || featuredFrames[0];
  const currentColor = {
    hex: "#000000",
    rimHex: "#000000",
    bridgeHex: "#000000",
  };

  // Subtle Mouse Parallax for background editorial watermark
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 90, damping: 24 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 90, damping: 24 });

  // Hero Scroll Parallax Depth (useScroll + useSpring + useTransform)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 120,
  });

  // Left Headline Column Parallax
  const textY = useTransform(smoothScrollProgress, [0, 1], [0, 68]);
  const textScale = useTransform(smoothScrollProgress, [0, 1], [1, 0.96]);
  const textOpacity = useTransform(smoothScrollProgress, [0, 0.85], [1, 0.22]);

  // Right 3D Eyewear Column Parallax (moves at distinct speed + subtle scale/fade)
  const stageY = useTransform(smoothScrollProgress, [0, 1], [0, 124]);
  const stageScale = useTransform(smoothScrollProgress, [0, 1], [1, 0.9]);
  const stageOpacity = useTransform(smoothScrollProgress, [0, 0.9], [1, 0.26]);

  // Background Editorial Watermark Parallax
  const watermarkY = useTransform(smoothScrollProgress, [0, 1], [0, 165]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * -32);
    mouseY.set(ny * -18);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        backgroundColor: "#10233E",
        backgroundImage:
          "radial-gradient(ellipse 60% 55% at 74% 48%, rgba(59, 91, 138, 0.28) 0%, rgba(16, 35, 62, 0) 70%), linear-gradient(135deg, #0B172A 0%, #10233E 55%, #132B4C 100%)",
      }}
      className="relative overflow-hidden pt-28 pb-24 sm:pt-36 sm:pb-28 lg:min-h-[88vh] flex items-center"
    >
      {/* Subtle Architectural Editorial Grid Hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
      >
        <div className="mx-auto h-full max-w-7xl border-x border-white grid grid-cols-3">
          <div className="border-r border-white/60" />
          <div className="border-r border-white/60" />
          <div />
        </div>
      </div>

      {/* Subtle Giant Editorial Background Watermark (Does not obscure foreground copy) */}
      <motion.div
        aria-hidden="true"
        style={{ x: smoothMouseX, y: watermarkY }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-end pr-4 sm:pr-12 select-none z-0 will-change-transform"
      >
        <motion.span
          style={{ y: smoothMouseY }}
          className="font-watermark-editorial text-[20vw] sm:text-[15vw] font-extrabold uppercase leading-none tracking-[-0.05em] text-white/[0.04]"
        >
          KEJORA
        </motion.span>
      </motion.div>

      {/* Main Split Editorial Grid: Left Concise Typography, Right Interactive 3D Frame */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* LEFT COLUMN: Bold Editorial Promotional Typography */}
          <motion.div
            style={{ y: textY, scale: textScale, opacity: textOpacity }}
            className="lg:col-span-6 space-y-6 text-white will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur-md border border-white/15"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                VIRTUAL TRY-ON 3D • KEJORA OPTIK
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <h1 className="font-display-editorial text-[40px] sm:text-[52px] lg:text-[60px] font-extrabold leading-[1.06] tracking-[-0.03em] text-white">
                Gaya yang pas,
                <br />
                <span className="text-white">dimulai dari sini.</span>
              </h1>

              <p className="max-w-lg text-[15px] sm:text-[17px] leading-[1.65] text-[#E2E8F0]">
                Putar kacamata 360°, lihat detail setiap sudut, dan coba
                langsung di wajah Anda lewat kamera AR real-time.
              </p>
            </motion.div>

            {/* Dual Pill CTA Buttons with Micro-interactions */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={SPRING_TRANSITION}
                onClick={() => onOpenTryOn?.(currentFrame, 0)}
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[14px] font-bold text-[#10233E] shadow-[0_12px_30px_rgba(0,0,0,0.24)] transition-all duration-200 hover:bg-[#CBD5E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Mulai Try-On</span>
                <ArrowRight className="h-4 w-4 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={SPRING_TRANSITION}
                onClick={onScrollCatalog}
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-6 text-[14px] font-semibold text-white backdrop-blur-md border border-white/50 transition-all duration-200 hover:bg-white/20 hover:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Lihat Katalog</span>
                <ArrowDown className="h-4 w-4 stroke-[2] text-white transition-transform duration-200 group-hover:translate-y-0.5" />
              </motion.button>
            </motion.div>

            {/* Subtle Interaction Hint */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 pt-2 text-[12px] sm:text-[13px] font-medium text-[#E2E8F0]"
            >
              <Move3d className="h-3.5 w-3.5 text-white shrink-0" />
              <span>
                Gerakkan kursor untuk memutar sudut • Klik untuk mencoba
              </span>
            </motion.p>
          </motion.div>

          {/* RIGHT COLUMN: Balanced Interactive 3D Eyewear Frame */}
          <motion.div
            style={{ y: stageY, scale: stageScale, opacity: stageOpacity }}
            className="lg:col-span-6 will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={
                isRevealed
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 16, scale: 0.96 }
              }
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col items-center"
            >
              {/* Clean 3D Eyewear on solid Navy (no rings / circles) */}
              <div className="relative flex h-[340px] sm:h-[410px] lg:h-[440px] w-full items-center justify-center">
                {/* Interactive 3D GLB Canvas */}
                <div className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing">
                  <InteractiveEyewearStage
                    frame={currentFrame}
                    activeColor={currentColor}
                    colorIndex={0}
                    variant="hero"
                    autoRotate={true}
                    isActive={isHeroInView}
                  />
                </div>
              </div>

              {/* Clean Floating Controls & 360° Badge Beneath 3D Eyewear */}
              <div className="relative z-20 -mt-2 flex flex-wrap items-center justify-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md border border-white/25">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  3D INTERACTIVE • 360° VIEW
                </span>

                {/* Featured Frame Switcher Pills */}
                {heroFrames.length > 1 && (
                  <div className="flex items-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur-md border border-white/15">
                    {heroFrames.map((frame, idx) => {
                      const active = idx === activeIdx;
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          onMouseEnter={() =>
                            preloadGlassesModel(
                              frame.model3dUrl || frame.modelUrl
                            )
                          }
                          onClick={() => setActiveIdx(idx)}
                          className={cn(
                            "rounded-full px-3 py-1 text-[11px] font-semibold transition-all",
                            active
                              ? "bg-white text-[#10233E] shadow-sm"
                              : "text-[#E2E8F0] hover:text-white"
                          )}
                        >
                          {frame.name.split(" ")[0]}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Quick Mode Triggers: 3D View | AR */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpen3DModal?.(currentFrame, 0)}
                    title="Buka Studio 3D View 360°"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/12 px-3 text-[11px] font-semibold text-white backdrop-blur-md border border-white/20 transition-colors hover:bg-white hover:text-[#10233E]"
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>3D View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenTryOn?.(currentFrame, 0)}
                    title="Uji Langsung Kamera AR"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#3B5B8A] px-3 text-[11px] font-semibold text-white border border-white/20 transition-colors hover:bg-white hover:text-[#10233E]"
                  >
                    <ScanFace className="h-3.5 w-3.5" />
                    <span>AR Try-On</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

    </section>
  );
}
