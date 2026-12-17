"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  ScanFace,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import EyewearRenderer from "@/components/ui/EyewearRenderer";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { preloadGlassesModel } from "@/components/try-on/GlassesModel3D";
import { openWhatsAppOrder } from "@/lib/whatsapp";
import { cn, SPRING_TRANSITION } from "@/lib/utils";

const InteractiveEyewearStage = dynamic(
  () => import("@/components/three/InteractiveEyewearStage"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex items-center gap-2.5 rounded-full bg-white px-5 py-2.5 text-[13px] font-semibold text-[#10233E] shadow-md border border-[#CBD5E1]">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-[#3B5B8A]" />
          <span>Menyiapkan Studio 3D 360°...</span>
        </div>
      </div>
    ),
  }
);

export default function Frame3DModal({
  isOpen,
  frame,
  allFrames = [],
  initialColorIdx = 0,
  onSelectFrame,
  onSwitchToAR,
  onClose,
}) {
  const modalCardRef = useRef(null);
  const frameKey = `${frame?.id || "default"}:${initialColorIdx}`;
  const [colorState, setColorState] = useState({
    key: frameKey,
    idx: initialColorIdx,
  });
  const selectedColorIdx =
    colorState.key === frameKey ? colorState.idx : initialColorIdx;
  const setSelectedColorIdx = useCallback(
    (nextIdx) => {
      setColorState({ key: frameKey, idx: nextIdx });
    },
    [frameKey]
  );

  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlCommand, setControlCommand] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    };
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, [isOpen, onClose]);

  const sendCameraCommand = useCallback((type) => {
    setControlCommand({ type, nonce: Date.now() + Math.random() });
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && modalCardRef.current?.requestFullscreen) {
        await modalCardRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  if (!isOpen || !frame) return null;

  const colors =
    Array.isArray(frame.colors) && frame.colors.length > 0
      ? frame.colors
      : [{ id: "obsidian", name: "Obsidian Ink", hex: "#10233E" }];
  const safeColorIdx = selectedColorIdx < colors.length ? selectedColorIdx : 0;
  const activeColor = colors[safeColorIdx] || colors[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E36]/60 p-3 sm:p-5 backdrop-blur-xl overflow-y-auto"
      >
        <motion.div
          ref={modalCardRef}
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={SPRING_TRANSITION}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "relative flex flex-col overflow-hidden bg-white shadow-[0_32px_90px_rgba(15,30,54,0.28)] border border-[#CBD5E1]/80 transition-all",
            isFullscreen
              ? "h-screen w-screen max-w-none rounded-none p-4 sm:p-6"
              : "w-full max-w-5xl rounded-3xl p-4 sm:p-6"
          )}
        >
          {/* TOP HEADER: Frame Title + Instructions (Left) & 3D | AR | Fullscreen | Close (Right) */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display-editorial text-[20px] sm:text-[23px] font-extrabold tracking-[-0.025em] text-[#10233E]">
                  {frame.name}
                </h3>
                <span className="rounded-full bg-[#10233E]/[0.07] px-3 py-0.5 text-[11px] font-bold text-[#3B5B8A]">
                  {activeColor.name}
                </span>
                {frame.dimensions && (
                  <span className="hidden md:inline-block rounded-full bg-[#F6F7F9] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] border border-[#CBD5E1]/60 tabular-nums">
                    {frame.dimensions}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[12px] sm:text-[13px] font-medium text-[#64748B]">
                Drag to rotate • Scroll to zoom
              </p>
            </div>

            {/* Right Mode Switcher: 3D | AR | Fullscreen | Close (X) */}
            <div className="flex items-center justify-between sm:justify-end gap-2">
              <div className="inline-flex items-center rounded-full bg-[#F6F7F9] p-1 border border-[#CBD5E1]/75">
                <button
                  type="button"
                  aria-pressed={true}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#10233E] px-3.5 py-1.5 text-[12px] font-semibold text-[#F8FAFC] shadow-sm"
                >
                  <Box className="h-3.5 w-3.5 stroke-[2]" />
                  <span>3D</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSwitchToAR?.(frame, safeColorIdx)}
                  title="Beralih ke Kamera AR Virtual Try-On"
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[#475569] transition-colors hover:text-[#10233E]"
                >
                  <ScanFace className="h-3.5 w-3.5 stroke-[2]" />
                  <span>AR</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
                title={isFullscreen ? "Keluar Fullscreen" : "Fullscreen"}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F6F7F9] text-[#10233E] border border-[#CBD5E1]/75 transition-colors hover:border-[#3B5B8A] hover:text-[#3B5B8A]"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4 stroke-[2]" />
                ) : (
                  <Maximize2 className="h-4 w-4 stroke-[2]" />
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup Modal 3D View"
                title="Tutup (Esc)"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#10233E] text-[#F8FAFC] transition-colors hover:bg-[#3B5B8A]"
              >
                <X className="h-4 w-4 stroke-[2.2]" />
              </button>
            </div>
          </div>

          {/* CENTER 3D STUDIO CANVAS */}
          <div
            className={cn(
              "relative mt-4 w-full overflow-hidden rounded-3xl border border-[#CBD5E1]/65 cursor-grab active:cursor-grabbing",
              isFullscreen ? "flex-1 min-h-[380px]" : "h-[280px] sm:h-[360px] lg:h-[380px]"
            )}
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 44%, #FFFFFF 0%, #F6F7F9 64%, #E9EEF5 100%)",
            }}
          >
            {/* Subtle Info Pill Top-Left */}
            <div className="pointer-events-none absolute top-4 left-4 z-10 hidden sm:flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-semibold text-[#10233E] backdrop-blur-md shadow-sm border border-[#CBD5E1]/75">
              <span className="h-2 w-2 rounded-full bg-[#3B5B8A]" />
              <span>{frame.material || "Kejora Optik 360° Studio"}</span>
            </div>

            <InteractiveEyewearStage
              frame={frame}
              activeColor={activeColor}
              variant="modal"
              autoRotate={autoRotate}
              controlCommand={controlCommand}
            />

            {/* Bottom-Right Floating 3D Controls: Reset View, Zoom In, Zoom Out, Auto-Rotate */}
            <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 rounded-full bg-white/95 p-1.5 backdrop-blur-xl shadow-[0_10px_30px_rgba(15,30,54,0.08)] border border-[#CBD5E1]/80">
              <button
                type="button"
                onClick={() => sendCameraCommand("reset")}
                title="Reset View"
                aria-label="Reset View"
                className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold text-[#10233E] transition-colors hover:bg-[#F6F7F9]"
              >
                <RotateCcw className="h-3.5 w-3.5 stroke-[2]" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <div className="h-5 w-px bg-[#CBD5E1]/70" />

              <button
                type="button"
                onClick={() => sendCameraCommand("zoomIn")}
                title="Zoom In"
                aria-label="Zoom In"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#10233E] transition-colors hover:bg-[#F6F7F9]"
              >
                <ZoomIn className="h-4 w-4 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={() => sendCameraCommand("zoomOut")}
                title="Zoom Out"
                aria-label="Zoom Out"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#10233E] transition-colors hover:bg-[#F6F7F9]"
              >
                <ZoomOut className="h-4 w-4 stroke-[2]" />
              </button>

              <div className="h-5 w-px bg-[#CBD5E1]/70" />

              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                aria-pressed={autoRotate}
                title="Toggle Auto-Rotate 360°"
                className={cn(
                  "flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition-colors",
                  autoRotate
                    ? "bg-[#10233E] text-[#F8FAFC] shadow-sm"
                    : "text-[#475569] hover:bg-[#F6F7F9] hover:text-[#10233E]"
                )}
              >
                <RefreshCw
                  className={cn(
                    "h-3.5 w-3.5 stroke-[2]",
                    autoRotate && "animate-spin [animation-duration:6s]"
                  )}
                />
                <span className="hidden sm:inline">Auto-Rotate</span>
              </button>
            </div>
          </div>

          {/* BOTTOM BAR: Full-width Color Variants + Quick Model Switcher + Action CTAs */}
          <div className="mt-4 space-y-3 pt-3.5 border-t border-slate-200">
            {/* 1. Full-width Color Variant Selector (no overlapping buttons) */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
                  TRY ON MODELS — VARIAN WARNA ({colors.length})
                </span>
                <span className="text-[11px] font-medium text-[#475569]">
                  Cocok untuk wajah:{" "}
                  <strong className="text-[#10233E]">
                    {Array.isArray(frame.recommendedFaces)
                      ? frame.recommendedFaces.join(", ")
                      : frame.primaryFace}
                  </strong>
                </span>
              </div>

              <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1">
                {colors.map((color, idx) => {
                  const isSelected = idx === safeColorIdx;
                  return (
                    <button
                      key={color.id || idx}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      className={cn(
                        "flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2 text-left transition-all",
                        isSelected
                          ? "bg-[#10233E] text-[#F8FAFC] shadow-sm ring-2 ring-[#3B5B8A]"
                          : "bg-[#F6F7F9] text-[#10233E] border border-[#CBD5E1]/65 hover:border-[#3B5B8A]"
                      )}
                    >
                      <div className="flex h-8 w-12 items-center justify-center rounded-xl bg-white p-1 border border-[#CBD5E1]/50">
                        <EyewearRenderer
                          shapeStyle={frame.shapeStyle}
                          color={{
                            hex: color.hex,
                            rimHex: color.hex,
                            bridgeHex: color.hex,
                          }}
                          showShadow={false}
                          className="w-full h-auto"
                        />
                      </div>
                      <div className="pr-1">
                        <span className="flex items-center gap-1.5 text-[12px] font-semibold leading-tight">
                          <span
                            className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                            style={{ backgroundColor: color.hex }}
                          />
                          {color.name}
                        </span>
                        <span
                          className={cn(
                            "block text-[10px] font-medium",
                            isSelected ? "text-[#CBD5E1]" : "text-[#64748B]"
                          )}
                        >
                          {isSelected ? "Sedang Tampil" : "Pilih Varian"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Quick Other-Model Selector Strip */}
            {allFrames.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 border-t border-slate-100">
                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#64748B] mr-1">
                  Model Lain:
                </span>
                {allFrames.map((item) => {
                  const active = item.id === frame.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() =>
                        preloadGlassesModel(item.model3dUrl || item.modelUrl)
                      }
                      onClick={() => onSelectFrame?.(item)}
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors",
                        active
                          ? "bg-[#3B5B8A] text-[#F8FAFC]"
                          : "bg-[#F6F7F9] text-[#475569] hover:bg-[#10233E] hover:text-[#F8FAFC]"
                      )}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            )}

            {/* 3. Dedicated Action Bar: Selected Variant Summary + WhatsApp & AR Try-On Buttons */}
            <div className="flex flex-col gap-2.5 pt-2.5 border-t border-slate-100 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-[12px] text-[#475569]">
                <span
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15 shrink-0"
                  style={{ backgroundColor: activeColor.hex }}
                />
                <span>
                  Pilihan aktif:{" "}
                  <strong className="text-[#10233E]">
                    {frame.name} — {activeColor.name}
                  </strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openWhatsAppOrder(frame, activeColor)}
                  className="inline-flex h-10 sm:h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-[12.5px] sm:text-[13px] font-semibold text-[#10233E] border border-[#CBD5E1] shadow-xs transition-colors hover:border-[#10233E] hover:bg-[#F6F7F9]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#16A34A]" />
                  <span>Pesan Frame Ini (WhatsApp)</span>
                </button>

                <motion.button
                  type="button"
                  whileHover="hover"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onSwitchToAR?.(frame, safeColorIdx)}
                  className="inline-flex h-10 sm:h-11 items-center justify-center gap-2.5 rounded-full bg-[#10233E] px-6 text-[12.5px] sm:text-[13px] font-semibold text-[#F8FAFC] shadow-[0_8px_22px_rgba(16,35,62,0.18)] transition-colors hover:bg-[#3B5B8A]"
                >
                  <ScanFace className="h-4 w-4 stroke-[2]" />
                  <span>Coba Virtual di Wajah</span>
                  <motion.span
                    variants={{ hover: { x: 3 } }}
                    transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  >
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.2]" />
                  </motion.span>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
