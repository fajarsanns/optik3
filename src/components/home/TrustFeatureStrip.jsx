"use client";

import React from "react";
import { motion } from "framer-motion";
import { Box, Globe, ScanFace, Sparkles } from "lucide-react";

const TRUST_FEATURES = [
  {
    title: "Scan Wajah Real-Time",
    subtitle: "Presisi posisi frame di wajah",
    icon: ScanFace,
  },
  {
    title: "Inspeksi 3D 360°",
    subtitle: "Putar & zoom detail bingkai",
    icon: Box,
  },
  {
    title: "Rekomendasi Akurat",
    subtitle: "Sesuai anatomi bentuk wajah",
    icon: Sparkles,
  },
  {
    title: "Tanpa Instalasi",
    subtitle: "Langsung jalan di browser",
    icon: Globe,
  },
];

const EASE_EDITORIAL = [0.22, 1, 0.36, 1];

const STRIP_CONTAINER_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: EASE_EDITORIAL,
      delayChildren: 0.04,
      staggerChildren: 0.09,
    },
  },
};

const STRIP_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE_EDITORIAL,
    },
  },
};

export default function TrustFeatureStrip() {
  return (
    <motion.section
      aria-label="Keunggulan Utama Kejora Optik"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.25 }}
      variants={STRIP_CONTAINER_VARIANTS}
      className="mx-auto max-w-7xl px-4 pt-4 pb-2 sm:px-6 lg:px-8 will-change-transform"
    >
      <div className="rounded-2xl bg-white/85 px-5 py-4 backdrop-blur-sm border border-slate-200/80 shadow-[0_4px_20px_rgba(16,35,62,0.03)]">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-slate-200/80">
          {TRUST_FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                variants={STRIP_ITEM_VARIANTS}
                className={`flex items-center gap-3 will-change-transform ${
                  idx > 0 ? "lg:pl-6" : ""
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#3B5B8A] ring-1 ring-inset ring-[#CBD5E1]/70">
                  <Icon className="h-4 w-4 stroke-[1.9]" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-[13px] font-bold tracking-[-0.01em] text-[#10233E]">
                    {item.title}
                  </h3>
                  <p className="truncate text-[12px] text-[#64748B]">
                    {item.subtitle}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
