"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Layers,
  RotateCcw,
  ScanFace,
  Sparkles,
} from "lucide-react";
import { cn, SPRING_TRANSITION } from "@/lib/utils";

export const FACE_SHAPE_CHOICES = [
  { value: "Semua", label: "Semua Bentuk" },
  { value: "Bulat", label: "Bulat" },
  { value: "Oval", label: "Oval" },
  { value: "Kotak", label: "Kotak" },
  { value: "Hati", label: "Hati" },
  { value: "Diamond", label: "Diamond" },
];

export const FRAME_STYLE_CHOICES = [
  { value: "Semua", label: "Semua Gaya" },
  { value: "Minimalis", label: "Minimalis" },
  { value: "Rimless", label: "Rimless" },
  { value: "Bold", label: "Bold" },
  { value: "Classic", label: "Classic" },
];

export const MATERIAL_CHOICES = [
  { value: "Semua", label: "Semua Material" },
  { value: "Titanium", label: "Titanium" },
  { value: "Asetat", label: "Asetat" },
  { value: "Metal", label: "Metal" },
];

function CapsuleDropdown({
  id,
  label,
  icon: Icon,
  value,
  options,
  isOpen,
  onToggle,
  onSelect,
}) {
  const activeOption = options.find((o) => o.value === value) || options[0];
  const isFiltered = value !== "Semua";

  return (
    <div className="relative flex-1 min-w-0">
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-2xl lg:rounded-full px-4 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]",
          isOpen
            ? "bg-[#F7F8FA]"
            : isFiltered
            ? "bg-[#3B5B8A]/[0.08] hover:bg-[#3B5B8A]/[0.12]"
            : "hover:bg-[#F7F8FA]"
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
              isFiltered
                ? "bg-[#10233E] text-white"
                : "bg-[#F7F8FA] text-[#3B5B8A] ring-1 ring-[#CBD5E1]/70"
            )}
          >
            <Icon className="h-4 w-4 stroke-[1.9]" />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748B]">
              {label}
            </span>
            <span className="block truncate text-[13px] sm:text-[14px] font-bold text-[#10233E]">
              {activeOption.label}
            </span>
          </div>
        </div>

        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 right-0 sm:min-w-[210px] top-[calc(100%+8px)] z-30 rounded-2xl bg-white p-1.5 shadow-[0_18px_44px_rgba(16,35,62,0.12)] border border-[#CBD5E1]/80"
          >
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => onSelect(opt.value)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-colors",
                    selected
                      ? "bg-[#10233E] text-white"
                      : "text-[#10233E] hover:bg-[#F7F8FA]"
                  )}
                >
                  <span>{opt.label}</span>
                  {selected && <Check className="h-3.5 w-3.5 stroke-[2.3]" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function QuickRecommendationBar({
  filters,
  onChangeFilter,
  onApplyRecommendation,
  onResetFilters,
  matchedCount = 0,
}) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const containerRef = useRef(null);

  const hasActiveFilter =
    filters.faceShape !== "Semua" ||
    filters.frameStyle !== "Semua" ||
    filters.material !== "Semua";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <section
      aria-label="Filter Rekomendasi Cepat"
      className="relative z-20 mx-auto max-w-6xl px-4 pt-12 pb-6 sm:px-6 lg:pt-14"
    >
      <div className="mb-6 text-center">
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block rounded-full bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5B8A] border border-[#CBD5E1]/80"
        >
          Rekomendasi Bingkai Personal
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display-editorial mt-3 text-[24px] sm:text-[32px] lg:text-[36px] font-extrabold tracking-[-0.025em] text-[#10233E] leading-tight"
        >
          Temukan frame yang ideal untuk bentuk wajah Anda!
        </motion.h2>
      </div>

      {/* Main Horizontal Interactive Capsule Bar */}
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl lg:rounded-full bg-white p-2 sm:p-2.5 shadow-[0_12px_36px_rgba(16,35,62,0.05)] border border-[#CBD5E1]/80"
      >
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <CapsuleDropdown
            id="filter-face-shape"
            label="Bentuk Wajah"
            icon={ScanFace}
            value={filters.faceShape}
            options={FACE_SHAPE_CHOICES}
            isOpen={openDropdown === "face"}
            onToggle={() =>
              setOpenDropdown((prev) => (prev === "face" ? null : "face"))
            }
            onSelect={(val) => {
              onChangeFilter("faceShape", val);
              setOpenDropdown(null);
            }}
          />

          <div className="hidden lg:block h-8 w-px bg-[#CBD5E1]/70" />

          <CapsuleDropdown
            id="filter-frame-style"
            label="Gaya Frame"
            icon={Sparkles}
            value={filters.frameStyle}
            options={FRAME_STYLE_CHOICES}
            isOpen={openDropdown === "style"}
            onToggle={() =>
              setOpenDropdown((prev) => (prev === "style" ? null : "style"))
            }
            onSelect={(val) => {
              onChangeFilter("frameStyle", val);
              setOpenDropdown(null);
            }}
          />

          <div className="hidden lg:block h-8 w-px bg-[#CBD5E1]/70" />

          <CapsuleDropdown
            id="filter-material"
            label="Material"
            icon={Layers}
            value={filters.material}
            options={MATERIAL_CHOICES}
            isOpen={openDropdown === "material"}
            onToggle={() =>
              setOpenDropdown((prev) =>
                prev === "material" ? null : "material"
              )
            }
            onSelect={(val) => {
              onChangeFilter("material", val);
              setOpenDropdown(null);
            }}
          />

          {/* Action Pill Button: Lihat Saran → */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={SPRING_TRANSITION}
            onClick={() => {
              setOpenDropdown(null);
              onApplyRecommendation?.();
            }}
            className="group inline-flex h-12 lg:h-13 shrink-0 items-center justify-center gap-2.5 rounded-2xl lg:rounded-full bg-[#10233E] px-6 text-[13px] sm:text-[14px] font-semibold text-white shadow-[0_8px_22px_rgba(16,35,62,0.16)] transition-colors hover:bg-[#3B5B8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]"
          >
            <span>Lihat Saran</span>
            <ArrowRight className="h-4 w-4 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
          </motion.button>
        </div>
      </motion.div>

      {/* Subtle Active Filter Summary & Reset Pill */}
      <AnimatePresence>
        {hasActiveFilter && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5 text-[12px] text-[#475569]"
          >
            <span className="font-medium">
              Menampilkan{" "}
              <strong className="text-[#10233E]">{matchedCount} frame</strong>{" "}
              yang serasi
            </span>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#10233E] border border-[#CBD5E1] transition-colors hover:border-[#3B5B8A] hover:text-[#3B5B8A]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Pilihan</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
