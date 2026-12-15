"use client";

import React, { useState } from "react";
import { ArrowRight, Box, ScanFace } from "lucide-react";
import EyewearRenderer from "@/components/ui/EyewearRenderer";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { preloadGlassesModel } from "@/components/try-on/GlassesModel3D";
import { openWhatsAppOrder } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export default function FrameCard({ frame, onTryOn, onOpen3DView }) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [thumbBroken, setThumbBroken] = useState(false);

  const colors =
    Array.isArray(frame.colors) && frame.colors.length > 0
      ? frame.colors
      : [{ id: "obsidian", name: "Obsidian Ink", hex: "#10233E" }];
  const activeColor = colors[selectedColorIdx] || colors[0];
  const variantCount = colors.length;

  const hasCustomUploadThumb =
    Boolean(frame.thumbnailUrl) &&
    frame.thumbnailUrl.startsWith("/uploads/") &&
    !thumbBroken;

  return (
    <article
      onMouseEnter={() => {
        preloadGlassesModel(frame.model3dUrl || frame.modelUrl);
      }}
      className="group relative flex h-full flex-col rounded-3xl bg-white p-3.5 border border-[#CBD5E1]/65 shadow-[0_4px_20px_rgba(16,35,62,0.03)] hover:-translate-y-1 transition-all duration-300 will-change-transform"
    >
      {/* Minimalist Soft-Gray Image Container */}
      <div
        onClick={() => onOpen3DView?.(frame, selectedColorIdx)}
        role="button"
        tabIndex={0}
        onFocus={() => preloadGlassesModel(frame.model3dUrl || frame.modelUrl)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen3DView?.(frame, selectedColorIdx);
          }
        }}
        aria-label={`Buka 3D View 360° untuk ${frame.name}`}
        className="relative aspect-[4/3.1] w-full cursor-pointer overflow-hidden rounded-3xl bg-[#F4F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]"
      >
        {/* Hover-Reveal Top Badges (Varian & Bentuk Wajah) */}
        <div className="pointer-events-none absolute top-3 inset-x-3 z-10 flex items-center justify-between opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#10233E] shadow-sm border border-[#CBD5E1]/70">
            <span
              className="h-2 w-2 rounded-full ring-1 ring-black/10"
              style={{ backgroundColor: activeColor.hex }}
            />
            {variantCount} varian
          </span>

          <span className="inline-flex items-center rounded-full bg-[#10233E]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            {frame.primaryFace || "Oval"}
          </span>
        </div>

        {/* Eyewear Thumbnail or Parametric Vector Silhouette */}
        <div className="flex h-full w-full items-center justify-center px-6 transition-transform duration-300 group-hover:scale-105">
          {hasCustomUploadThumb ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={frame.thumbnailUrl}
              alt={frame.name}
              onError={() => setThumbBroken(true)}
              className="max-h-[135px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(16,35,62,0.08)]"
            />
          ) : (
            <EyewearRenderer
              shapeStyle={frame.shapeStyle}
              color={activeColor}
              showShadow={true}
              className="w-full max-w-[230px] h-auto"
            />
          )}
        </div>
      </div>

      {/* Default Minimalist Info: Model Name + Short Meta */}
      <div className="px-1.5 pt-3.5 pb-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-[16px] font-bold tracking-[-0.02em] text-[#10233E]">
            {frame.name}
          </h3>

          {/* Subtle Color Swatches */}
          <div
            className="flex shrink-0 items-center gap-1.5"
            role="radiogroup"
            aria-label={`Varian warna ${frame.name}`}
          >
            {colors.slice(0, 4).map((color, idx) => {
              const active = idx === selectedColorIdx;
              return (
                <button
                  key={color.id || idx}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={color.name}
                  title={color.name}
                  onClick={() => setSelectedColorIdx(idx)}
                  className={cn(
                    "h-3 w-3 rounded-full transition-transform duration-150 focus-visible:outline-none",
                    active
                      ? "ring-2 ring-offset-1 ring-[#10233E] scale-110"
                      : "ring-1 ring-black/15 hover:scale-110"
                  )}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
        </div>

        <p className="mt-1 text-[12px] font-medium text-[#64748B]">
          {variantCount} varian • Cocok: {frame.primaryFace || "Oval"}
        </p>

        {/* Hover-Reveal Pill Action Buttons + Always-Accessible WhatsApp Order CTA */}
        <div className="mt-3.5 space-y-2">
          <div className="grid grid-cols-2 gap-2 opacity-100 translate-y-0 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 sm:group-focus-within:opacity-100 sm:group-focus-within:translate-y-0 transition-all duration-300">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTryOn?.(frame, selectedColorIdx);
              }}
              className="group/btn inline-flex h-9 items-center justify-center gap-1 rounded-full bg-[#10233E] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#3B5B8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]"
            >
              <ScanFace className="h-3.5 w-3.5 shrink-0" />
              <span>Coba Virtual</span>
              <ArrowRight className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpen3DView?.(frame, selectedColorIdx);
              }}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#F4F5F7] px-2.5 text-[11px] font-semibold text-[#10233E] border border-[#CBD5E1]/80 transition-colors hover:border-[#3B5B8A] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]"
            >
              <Box className="h-3.5 w-3.5 text-[#3B5B8A]" />
              <span>3D View</span>
            </button>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openWhatsAppOrder(frame, activeColor);
            }}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-white px-3 text-[11.5px] font-semibold text-[#10233E] border border-[#CBD5E1] shadow-xs transition-all duration-200 hover:bg-[#10233E] hover:text-white hover:border-[#10233E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 text-[#16A34A] transition-colors group-hover:text-current" />
            <span>Pesan via WhatsApp</span>
          </button>
        </div>
      </div>
    </article>
  );
}
