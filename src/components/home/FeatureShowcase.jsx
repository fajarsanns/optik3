"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useInView, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Box,
  Compass,
  Move3d,
  ScanFace,
} from "lucide-react";
import { cn, SPRING_TRANSITION } from "@/lib/utils";

const InteractiveEyewearStage = dynamic(
  () => import("@/components/three/InteractiveEyewearStage"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-[#3B5B8A]" />
      </div>
    ),
  }
);

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Inspeksi Detail 3D (.GLB)",
    description:
      "Putar bingkai 360° penuh, perbesar engsel titanium atau bevel asetat, dan bandingkan setiap varian warna dalam pencahayaan studio.",
    badge: "3D Studio 360°",
    icon: Box,
  },
  {
    step: "02",
    title: "Aktifkan Kamera AR Real-Time",
    description:
      "Klik Coba Virtual untuk memetakan 468 titik anatomi wajah secara instan di browser tanpa mengunggah data wajah ke server.",
    badge: "Privasi Lokal 100%",
    icon: ScanFace,
  },
  {
    step: "03",
    title: "Kalibrasi Proporsi & Bentuk Wajah",
    description:
      "Sistem mendeteksi rasio wajah Anda (Oval, Bulat, Kotak, Hati, Diamond) dan menyelaraskan posisi tangkai serta bridge secara presisi.",
    badge: "Presisi Optik",
    icon: Compass,
  },
];

export default function FeatureShowcase({
  frames = [],
  showcaseRef,
  howItWorksRef,
  onScrollHowItWorks,
  onOpenTryOn,
  onOpen3DModal,
}) {
  const sectionRef = useRef(null);
  const isFeatureInView = useInView(sectionRef, { amount: 0.05 });
  const [selectedIdx, setSelectedIdx] = useState(0);

  const showcaseFrames = frames.slice(0, 4);
  const activeFrame = showcaseFrames[selectedIdx] || frames[0];
  const activeColor = activeFrame?.colors?.[0];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 120,
  });

  const leftColY = useTransform(smoothScrollProgress, [0, 1], [24, -24]);
  const rightColY = useTransform(smoothScrollProgress, [0, 1], [-20, 24]);

  return (
    <div ref={sectionRef} className="relative">
      {/* Feature Showcase (Split Layout + Minimalist Center 3D Eyewear) */}
      <motion.section
        ref={showcaseRef}
        id="studio-3d"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="scroll-mt-24 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20"
      >
        <div className="mb-12 text-center">
          <span className="inline-block rounded-full bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5B8A] border border-[#CBD5E1]/80">
            Teknologi Spatial Kejora Optik
          </span>
          <h2 className="font-display-editorial mt-3 text-[26px] sm:text-[36px] lg:text-[40px] font-extrabold tracking-[-0.025em] text-[#10233E] leading-tight">
            Dua Pengalaman Visual dalam Satu Studio
          </h2>
        </div>

        {/* 3-Column Split Layout */}
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT COLUMN: Presisi Tracking 3D */}
          <motion.div
            style={{ y: leftColY }}
            className="lg:col-span-4 rounded-3xl bg-white p-7 shadow-[0_8px_30px_rgba(16,35,62,0.04)] border border-[#CBD5E1]/75 will-change-transform"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#10233E] text-white">
              <ScanFace className="h-5 w-5 stroke-[1.9]" />
            </div>
            <span className="mt-5 inline-block rounded-full bg-[#F7F8FA] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3B5B8A] border border-[#CBD5E1]/60">
              468 Titik Biometrik Wajah
            </span>
            <h3 className="font-display-editorial mt-3 text-[22px] font-bold tracking-[-0.02em] text-[#10233E] leading-tight">
              Presisi Tracking 3D
            </h3>
            <p className="mt-2.5 text-[14px] leading-relaxed text-[#475569]">
              Deteksi titik wajah real-time sehingga tangkai kacamata mengikuti
              pergerakan kepala secara natural dari berbagai sudut kemiringan.
            </p>
            <button
              type="button"
              onClick={() => onOpenTryOn?.(activeFrame, 0)}
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-[#F7F8FA] px-4 py-2 text-[12px] font-semibold text-[#10233E] border border-[#CBD5E1]/75 transition-colors hover:border-[#3B5B8A] hover:text-[#3B5B8A]"
            >
              <span>Uji Kamera AR</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </motion.div>

          {/* CENTER COLUMN: Clean Minimalist 3D Studio Stage */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div
              className="relative h-[320px] sm:h-[360px] w-full overflow-hidden rounded-[2rem] bg-white border border-[#CBD5E1]/80 shadow-[0_16px_48px_rgba(16,35,62,0.06)] cursor-grab active:cursor-grabbing"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 50% 48%, rgba(59, 91, 138, 0.09) 0%, #F7F8FA 58%, #FFFFFF 100%)",
              }}
            >
              {/* Thin Minimalist Orbit Circle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="h-[220px] w-[220px] rounded-full border border-[#CBD5E1]/75" />
              </div>

              {/* Top Subtle Status Row */}
              <div className="pointer-events-none absolute top-4 inset-x-4 z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8FA]/95 px-3 py-1 text-[11px] font-semibold text-[#10233E] border border-[#CBD5E1]/75">
                  <Move3d className="h-3.5 w-3.5 text-[#3B5B8A]" />
                  <span>Putar 360°</span>
                </span>
                <span className="rounded-full bg-[#10233E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  3D .GLB
                </span>
              </div>

              <InteractiveEyewearStage
                frame={activeFrame}
                activeColor={activeColor}
                colorIndex={0}
                variant="feature"
                autoRotate={true}
                isActive={isFeatureInView}
              />

              {/* Bottom Model Switcher Dots */}
              {showcaseFrames.length > 1 && (
                <div className="absolute bottom-4 inset-x-0 z-10 flex items-center justify-center gap-1.5 px-4">
                  {showcaseFrames.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      aria-label={`Tampilkan 3D ${item.name}`}
                      className={cn(
                        "h-2 rounded-full transition-all",
                        idx === selectedIdx
                          ? "w-6 bg-[#10233E]"
                          : "w-2 bg-[#CBD5E1] hover:bg-[#3B5B8A]"
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Eksplorasi 360° Tanpa Batas */}
          <motion.div
            style={{ y: rightColY }}
            className="lg:col-span-4 rounded-3xl bg-white p-7 shadow-[0_8px_30px_rgba(16,35,62,0.04)] border border-[#CBD5E1]/75 will-change-transform"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3B5B8A] text-white">
              <Box className="h-5 w-5 stroke-[1.9]" />
            </div>
            <span className="mt-5 inline-block rounded-full bg-[#F7F8FA] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3B5B8A] border border-[#CBD5E1]/60">
              Inspeksi Studio Softbox
            </span>
            <h3 className="font-display-editorial mt-3 text-[22px] font-bold tracking-[-0.02em] text-[#10233E] leading-tight">
              Eksplorasi 360° Tanpa Batas
            </h3>
            <p className="mt-2.5 text-[14px] leading-relaxed text-[#475569]">
              Putar, zoom, dan periksa detail setiap sudut frame sebelum
              memutuskan pilihan Anda — lengkap dengan simulasi varian warna.
            </p>
            <button
              type="button"
              onClick={() => onOpen3DModal?.(activeFrame, 0)}
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-[#F7F8FA] px-4 py-2 text-[12px] font-semibold text-[#10233E] border border-[#CBD5E1]/75 transition-colors hover:border-[#3B5B8A] hover:text-[#3B5B8A]"
            >
              <span>Buka 3D Inspector</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </motion.div>
        </div>

        {/* Bottom Centered Pill CTA: Pelajari Cara Kerja ↓ */}
        <div className="mt-10 flex justify-center">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={SPRING_TRANSITION}
            onClick={onScrollHowItWorks}
            className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-white px-6 text-[13px] font-semibold text-[#10233E] border border-[#CBD5E1] shadow-sm transition-colors hover:border-[#3B5B8A]"
          >
            <span>Pelajari Cara Kerja</span>
            <ArrowDown className="h-4 w-4 text-[#3B5B8A] transition-transform duration-200 group-hover:translate-y-0.5" />
          </motion.button>
        </div>
      </motion.section>

      {/* CARA KERJA SECTION */}
      <motion.section
        ref={howItWorksRef}
        id="cara-kerja"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="scroll-mt-24 mx-auto max-w-6xl px-4 pt-2 pb-16 sm:px-6 lg:pb-24"
      >
        <div className="rounded-[2rem] bg-white p-6 sm:p-10 shadow-[0_10px_40px_rgba(16,35,62,0.04)] border border-[#CBD5E1]/75">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-8 border-b border-slate-200">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5B8A]">
                Alur Pengalaman Kejora Optik
              </span>
              <h2 className="font-display-editorial mt-2 text-[24px] sm:text-[30px] font-extrabold tracking-[-0.025em] text-[#10233E]">
                Cara Kerja Virtual Try-On & 3D Studio
              </h2>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onOpenTryOn?.(activeFrame, 0)}
              className="group self-start lg:self-auto inline-flex h-11 items-center gap-2 rounded-full bg-[#10233E] px-5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#3B5B8A]"
            >
              <span>Mulai Kamera Virtual Try-On</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
            </motion.button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex flex-col justify-between rounded-2xl bg-[#F7F8FA] p-6 border border-[#CBD5E1]/60 hover:-translate-y-1 transition-transform duration-300"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display-editorial text-[24px] font-extrabold text-[#3B5B8A]/35">
                        {item.step}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#10233E] border border-[#CBD5E1]/70">
                        <Icon className="h-3.5 w-3.5 text-[#3B5B8A]" />
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[17px] font-bold tracking-[-0.015em] text-[#10233E]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13px] sm:text-[14px] leading-relaxed text-[#475569]">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
