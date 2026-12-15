"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn, SPRING_TRANSITION } from "@/lib/utils";

export const CATALOG_PILL_TABS = [
  { id: "Semua", label: "Semua" },
  { id: "Terpopuler", label: "Terpopuler" },
  { id: "Rimless", label: "Rimless" },
  { id: "Titanium", label: "Titanium" },
];

export default function SegmentedFilter({
  selectedTab = "Semua",
  onSelectTab,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="inline-flex w-full sm:w-auto items-center gap-1 overflow-x-auto no-scrollbar rounded-full bg-white p-1.5 shadow-[0_4px_18px_rgba(16,35,62,0.04)] border border-[#CBD5E1]/80"
      role="tablist"
      aria-label="Kategori Katalog Frame"
    >
      {CATALOG_PILL_TABS.map((tab) => {
        const isActive = selectedTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectTab?.(tab.id)}
            className={cn(
              "relative flex-1 sm:flex-initial whitespace-nowrap rounded-full px-5 py-1.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]",
              isActive
                ? "text-white"
                : "text-[#475569] hover:text-[#10233E]"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="catalog-pill-tab-indicator"
                transition={SPRING_TRANSITION}
                className="absolute inset-0 rounded-full bg-[#10233E] shadow-sm"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </motion.div>
  );
}
