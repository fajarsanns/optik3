"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  Database,
  RotateCcw,
  ScanFace,
  ShieldCheck,
} from "lucide-react";
import FloatingNavbar from "@/components/layout/FloatingNavbar";
import EditorialHero from "@/components/home/EditorialHero";
import TrustFeatureStrip from "@/components/home/TrustFeatureStrip";
import QuickRecommendationBar from "@/components/home/QuickRecommendationBar";
import SegmentedFilter from "@/components/catalog/SegmentedFilter";
import FrameCard from "@/components/catalog/FrameCard";
import Frame3DModal from "@/components/catalog/Frame3DModal";
import FeatureShowcase from "@/components/home/FeatureShowcase";
import EditorialFooter from "@/components/layout/EditorialFooter";
import CurvedDivider from "@/components/home/CurvedDivider";
import IntroReveal from "@/components/home/IntroReveal";
import { MOCK_FRAMES } from "@/lib/mock-frames";
import { warmupFaceMeshDetector } from "@/hooks/useFacePose3D";
import { SPRING_TRANSITION } from "@/lib/utils";

const SpatialTryOnStudio = dynamic(
  () => import("@/components/try-on/SpatialTryOnStudio"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[520px] w-full items-center justify-center rounded-3xl bg-[#10233E] text-white">
        <div className="flex items-center gap-3 rounded-full bg-white/10 px-5 py-2.5 text-[13px] font-semibold">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-[#CBD5E1]" />
          <span>Menyiapkan Kamera Virtual Try-On 3D...</span>
        </div>
      </div>
    ),
  }
);

function matchesQuickFilters(frame, filters, selectedTab) {
  // 1. Pill Tab above Catalog Grid: Semua | Terpopuler | Rimless | Titanium
  if (selectedTab === "Rimless") {
    const isRimless =
      frame.frameStyle === "RIMLESS" ||
      frame.shapeStyle === "oval" ||
      /rimless/i.test(frame.name || "") ||
      /rimless/i.test(frame.material || "");
    if (!isRimless) return false;
  } else if (selectedTab === "Titanium") {
    const isTitanium =
      frame.materialEnum === "TITANIUM" ||
      /titanium/i.test(frame.material || "");
    if (!isTitanium) return false;
  } else if (selectedTab === "Terpopuler") {
    const popularStyles = ["WAYFARER", "AVIATOR", "CAT_EYE", "RIMLESS"];
    const popularShapes = ["panto", "aviator", "cateye", "oval"];
    const isPopular =
      popularStyles.includes(frame.frameStyle) ||
      popularShapes.includes(frame.shapeStyle);
    if (!isPopular) return false;
  }

  // 2. Quick Recommendation Bar: Bentuk Wajah
  if (filters.faceShape !== "Semua") {
    const faces = Array.isArray(frame.recommendedFaces)
      ? frame.recommendedFaces
      : [];
    if (filters.faceShape === "Diamond") {
      const suitsDiamond =
        faces.includes("Diamond") ||
        faces.includes("Hati") ||
        faces.includes("Oval") ||
        ["cateye", "oval", "round", "browline"].includes(frame.shapeStyle);
      if (!suitsDiamond) return false;
    } else if (!faces.includes(filters.faceShape)) {
      return false;
    }
  }

  // 3. Quick Recommendation Bar: Gaya Frame (Minimalis, Rimless, Bold, Classic)
  if (filters.frameStyle !== "Semua") {
    if (filters.frameStyle === "Minimalis") {
      const isMinimal =
        frame.frameStyle === "ROUND" ||
        ["round", "geometric"].includes(frame.shapeStyle) ||
        frame.materialEnum === "METAL" ||
        /wire|geometric|minimal|halo/i.test(frame.name || "");
      if (!isMinimal) return false;
    } else if (filters.frameStyle === "Rimless") {
      const isRimless =
        frame.frameStyle === "RIMLESS" ||
        frame.shapeStyle === "oval" ||
        /rimless/i.test(frame.name || "");
      if (!isRimless) return false;
    } else if (filters.frameStyle === "Bold") {
      const isBold =
        ["RECTANGULAR", "CAT_EYE"].includes(frame.frameStyle) ||
        ["square", "cateye"].includes(frame.shapeStyle);
      if (!isBold) return false;
    } else if (filters.frameStyle === "Classic") {
      const isClassic =
        ["WAYFARER", "AVIATOR", "CLUBMASTER"].includes(frame.frameStyle) ||
        ["panto", "aviator", "browline"].includes(frame.shapeStyle);
      if (!isClassic) return false;
    }
  }

  // 4. Quick Recommendation Bar: Material (Titanium, Asetat, Metal)
  if (filters.material !== "Semua") {
    if (filters.material === "Titanium") {
      const isTitanium =
        frame.materialEnum === "TITANIUM" ||
        /titanium/i.test(frame.material || "");
      if (!isTitanium) return false;
    } else if (filters.material === "Asetat") {
      const isAcetate =
        frame.materialEnum === "ACETATE" ||
        frame.materialEnum === "MIXED" ||
        /acetat|asetat/i.test(frame.material || "");
      if (!isAcetate) return false;
    } else if (filters.material === "Metal") {
      const isMetal =
        frame.materialEnum === "METAL" ||
        frame.materialEnum === "MIXED" ||
        /steel|metal/i.test(frame.material || "");
      if (!isMetal) return false;
    }
  }

  return true;
}

let hasPlayedIntroThisLoad = false;

export default function HomePage() {
  const [showIntro] = useState(() => !hasPlayedIntroThisLoad);
  const [heroRevealed, setHeroRevealed] = useState(() => hasPlayedIntroThisLoad);
  const [activeNavTab, setActiveNavTab] = useState("katalog");
  const [selectedCatalogTab, setSelectedCatalogTab] = useState("Semua");
  const [quickFilters, setQuickFilters] = useState({
    faceShape: "Semua",
    frameStyle: "Semua",
    material: "Semua",
  });

  // Database-backed catalog frames (Prisma/MySQL with automatic MOCK_FRAMES fallback)
  const [catalogFrames, setCatalogFrames] = useState(MOCK_FRAMES);
  const [catalogSource, setCatalogSource] = useState("loading");

  // Virtual Try-On Camera Studio Modal State
  const [tryOnModalOpen, setTryOnModalOpen] = useState(false);
  const [selectedTryOnFrameId, setSelectedTryOnFrameId] = useState(
    MOCK_FRAMES[0].id
  );
  const [selectedTryOnColorIdx, setSelectedTryOnColorIdx] = useState(0);

  // Full-Featured 3D View Modal State
  const [modal3DOpen, setModal3DOpen] = useState(false);
  const [selected3DFrameId, setSelected3DFrameId] = useState(MOCK_FRAMES[0].id);
  const [selected3DColorIdx, setSelected3DColorIdx] = useState(0);

  // Smooth Scroll Section Refs
  const recommendRef = useRef(null);
  const koleksiRef = useRef(null);
  const virtualTryOnSectionRef = useRef(null);
  const studio3DRef = useRef(null);
  const caraKerjaRef = useRef(null);

  // Fetch frames from GET /api/frames (MySQL via Prisma, preserving 100% backend integration)
  useEffect(() => {
    let cancelled = false;
    async function loadFrames() {
      try {
        const res = await fetch("/api/frames", { cache: "no-store" });
        const json = await res.json();
        if (!cancelled && Array.isArray(json.data) && json.data.length > 0) {
          setCatalogFrames(json.data);
          setCatalogSource(json.source || "mysql");

          const tryOnParam =
            typeof window !== "undefined"
              ? new URLSearchParams(window.location.search).get("tryOn")
              : null;

          if (tryOnParam) {
            const matched = json.data.find(
              (f) =>
                f.slug === tryOnParam ||
                f.id === tryOnParam ||
                f.sku === tryOnParam
            );
            setSelectedTryOnFrameId(matched ? matched.id : json.data[0].id);
            setSelectedTryOnColorIdx(0);
            setTryOnModalOpen(true);
          } else {
            setSelectedTryOnFrameId((prevId) => {
              const exists = json.data.some((f) => f.id === prevId);
              return exists ? prevId : json.data[0].id;
            });
            setSelected3DFrameId((prevId) => {
              const exists = json.data.some((f) => f.id === prevId);
              return exists ? prevId : json.data[0].id;
            });
          }
        }
      } catch {
        if (!cancelled) {
          setCatalogSource("mock-fallback");
        }
      }
    }

    loadFrames();

    const handleVisibilityRefresh = () => {
      if (document.visibilityState === "visible") {
        loadFrames();
      }
    };
    window.addEventListener("focus", loadFrames);
    document.addEventListener("visibilitychange", handleVisibilityRefresh);

    // Warm up FaceMesh detector silently in the background
    const warmupTimer = setTimeout(() => {
      warmupFaceMeshDetector().catch(() => {});
    }, 800);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", loadFrames);
      document.removeEventListener("visibilitychange", handleVisibilityRefresh);
      clearTimeout(warmupTimer);
    };
  }, []);

  const handleFrameCalibrationSaved = useCallback((updatedFrame) => {
    if (!updatedFrame?.id) return;
    setCatalogFrames((prev) =>
      prev.map((f) =>
        f.id === updatedFrame.id || f.sku === updatedFrame.sku
          ? { ...f, ...updatedFrame }
          : f
      )
    );
  }, []);

  const filteredFrames = useMemo(() => {
    return catalogFrames.filter((frame) =>
      matchesQuickFilters(frame, quickFilters, selectedCatalogTab)
    );
  }, [catalogFrames, quickFilters, selectedCatalogTab]);

  const active3DFrame = useMemo(() => {
    return (
      catalogFrames.find((f) => f.id === selected3DFrameId) || catalogFrames[0]
    );
  }, [catalogFrames, selected3DFrameId]);

  const handleNavChange = (tabId) => {
    if (tabId === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setActiveNavTab(tabId);
    const refMap = {
      katalog: koleksiRef,
      "virtual-tryon": virtualTryOnSectionRef,
      "studio-3d": studio3DRef,
      "cara-kerja": caraKerjaRef,
    };
    const targetRef = refMap[tabId];
    if (targetRef?.current) {
      targetRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleQuickCategoryFromNavbar = useCallback((categoryTab) => {
    setSelectedCatalogTab(categoryTab);
    setQuickFilters({
      faceShape: "Semua",
      frameStyle: "Semua",
      material: "Semua",
    });
    setActiveNavTab("katalog");
    koleksiRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleOpenTryOnWithFrame = useCallback((frame, colorIdx = 0) => {
    if (frame?.id) {
      setSelectedTryOnFrameId(frame.id);
      setSelectedTryOnColorIdx(colorIdx);
    }
    setModal3DOpen(false);
    setTryOnModalOpen(true);
  }, []);

  const handleOpen3DModalWithFrame = useCallback((frame, colorIdx = 0) => {
    if (frame?.id) {
      setSelected3DFrameId(frame.id);
      setSelected3DColorIdx(colorIdx);
    }
    setTryOnModalOpen(false);
    setModal3DOpen(true);
  }, []);

  const handleResetAllFilters = () => {
    setQuickFilters({
      faceShape: "Semua",
      frameStyle: "Semua",
      material: "Semua",
    });
    setSelectedCatalogTab("Semua");
  };

  const activeFilter = `${selectedCatalogTab}-${quickFilters.faceShape}-${quickFilters.frameStyle}-${quickFilters.material}`;

  return (
    <div className="kejora-canvas min-h-screen flex flex-col">
      {/* Preloader Reveal (Center Navy Box Expand on Initial Page Load / Refresh) */}
      <IntroReveal
        active={showIntro}
        onReveal={() => setHeroRevealed(true)}
        onComplete={() => {
          hasPlayedIntroThisLoad = true;
          setHeroRevealed(true);
        }}
      />

      {/* A. Dynamic Transparent-to-Glass Navbar with Hover Mega-Dropdowns */}
      <FloatingNavbar
        activeTab={activeNavTab}
        isRevealed={heroRevealed}
        onTabChange={handleNavChange}
        onQuickCategorySelect={handleQuickCategoryFromNavbar}
        onOpenTryOn={() => handleOpenTryOnWithFrame(catalogFrames[0], 0)}
        onOpen3DStudio={() => handleOpen3DModalWithFrame(catalogFrames[0], 0)}
        onScrollRecommend={() =>
          recommendRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
        }
      />

      <main className="flex-1">
        {/* B. Editorial Hero Section (Left Bold Typography, Right Interactive 3D Frame + Scroll Parallax) */}
        <EditorialHero
          featuredFrames={catalogFrames}
          isRevealed={heroRevealed}
          onScrollCatalog={() =>
            koleksiRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            })
          }
          onOpen3DModal={handleOpen3DModalWithFrame}
          onOpenTryOn={handleOpenTryOnWithFrame}
        />

        {/* Curved divider: Hero (Navy) -> Off-White, morphs with scroll */}
        <CurvedDivider from="#10233E" to="#F7F8FA" />

        {/* C. Single-Row Clean Horizontal Feature Strip */}
        <TrustFeatureStrip />

        {/* D. Quick Recommendation Capsule Filter Bar (with whileInView Reveal) */}
        <div ref={recommendRef} className="scroll-mt-24">
          <QuickRecommendationBar
            filters={quickFilters}
            onChangeFilter={(key, val) =>
              setQuickFilters((prev) => ({ ...prev, [key]: val }))
            }
            onApplyRecommendation={() =>
              koleksiRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              })
            }
            onResetFilters={handleResetAllFilters}
            matchedCount={filteredFrames.length}
          />
        </div>

        {/* E. Katalog Frame & Modal 3D View (Split Header + Staggered Grid) */}
        <section
          ref={koleksiRef}
          id="katalog"
          className="scroll-mt-24 mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14"
        >
          <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {/* Kiri: Judul Besar Tebal + Tab Filter Pill di Bawahnya */}
            <div className="space-y-4">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.25 }}
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.08,
                    },
                  },
                }}
              >
                <motion.div
                  variants={{
                    hidden: { opacity: 0, x: 40 },
                    visible: {
                      opacity: 1,
                      x: 0,
                      transition: {
                        duration: 0.55,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    },
                  }}
                  className="flex flex-wrap items-center gap-2 will-change-transform"
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5B8A]">
                    Katalog Frame 3D
                  </span>
                  {catalogSource !== "loading" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#475569] border border-[#CBD5E1]/80">
                      <Database className="h-2.5 w-2.5 text-[#3B5B8A]" />
                      {catalogSource === "mysql"
                        ? "Database Aktif"
                        : "Katalog Studio"}
                    </span>
                  )}
                </motion.div>
                <motion.h2
                  variants={{
                    hidden: { opacity: 0, x: 56 },
                    visible: {
                      opacity: 1,
                      x: 0,
                      transition: {
                        duration: 0.6,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    },
                  }}
                  className="font-display-editorial mt-1.5 text-[30px] sm:text-[38px] font-extrabold tracking-[-0.025em] text-[#10233E] leading-tight will-change-transform"
                >
                  Katalog Frame Kacamata
                </motion.h2>
              </motion.div>

              <SegmentedFilter
                selectedTab={selectedCatalogTab}
                onSelectTab={setSelectedCatalogTab}
              />
            </div>

            {/* Kanan: Deskripsi Singkat 2 Baris Sejajar di Bagian Bawah Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.45,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col lg:items-end gap-2"
            >
              <span className="text-[12px] font-bold text-[#3B5B8A] tabular-nums">
                {filteredFrames.length} Model Tersedia
              </span>
              <p className="max-w-sm text-[14px] sm:text-[15px] leading-relaxed text-[#475569] lg:text-right">
                Jelajahi model dengan Try-On langsung, pilih varian warna, dan
                putar kacamata 360°.
              </p>
            </motion.div>
          </div>

          {/* Frame Cards Grid (plain div wrapper so async API load never blocks cards) */}
          {filteredFrames.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredFrames.map((frame, index) => (
                <motion.div
                  key={`${activeFilter}-${frame.id}`}
                  initial={{ opacity: 0, y: 28, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.12 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.06, 0.3),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="will-change-transform"
                >
                  <FrameCard
                    frame={frame}
                    onTryOn={handleOpenTryOnWithFrame}
                    onOpen3DView={handleOpen3DModalWithFrame}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center shadow-[0_6px_24px_rgba(16,35,62,0.04)] border border-[#CBD5E1]/75"
            >
              <p className="font-display-editorial text-[19px] font-bold text-[#10233E]">
                Belum ada frame dengan kombinasi filter tersebut
              </p>
              <p className="mt-1.5 max-w-md text-[14px] text-[#475569]">
                Coba ubah pilihan bentuk wajah, gaya bingkai, atau material untuk
                melihat rekomendasi model 3D lainnya.
              </p>
              <button
                type="button"
                onClick={handleResetAllFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#10233E] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#3B5B8A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tampilkan Semua Katalog</span>
              </button>
            </motion.div>
          )}
        </section>

        {/* Deep Navy Virtual Try-On Promotional Stage (#virtual-tryon) with Scroll Reveal */}
        <motion.section
          ref={virtualTryOnSectionRef}
          id="virtual-tryon"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="scroll-mt-24 mx-auto max-w-6xl px-4 py-8 sm:px-6"
        >
          <div className="relative overflow-hidden rounded-[2.25rem] bg-[#10233E] px-6 py-10 sm:px-12 sm:py-12 text-white shadow-[0_20px_54px_rgba(16,35,62,0.16)] ring-1 ring-white/10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#3B5B8A]/35 blur-3xl"
            />

            <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl space-y-3.5">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#CBD5E1] ring-1 ring-white/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#CBD5E1]" />
                  KEJORA OPTIK • AR CAMERA FITTING
                </div>
                <h2 className="font-display-editorial text-[26px] sm:text-[34px] font-extrabold tracking-[-0.025em] leading-[1.12]">
                  Coba Langsung Kacamata 3D di Wajah Anda
                </h2>
                <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#CBD5E1]/90">
                  Aktifkan kamera perangkat atau unggah foto wajah untuk melihat
                  proporsi ukuran bingkai, analisis bentuk wajah otomatis, dan
                  simpan snapshot gaya favorit Anda.
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-1 text-[12px] font-medium text-[#CBD5E1]/85">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#CBD5E1]" />
                    Privasi Kamera Lokal di Browser
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ScanFace className="h-4 w-4 text-[#CBD5E1]" />
                    Pelacakan Rotasi Kepala Real-Time
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_TRANSITION}
                  onClick={() =>
                    handleOpenTryOnWithFrame(
                      filteredFrames[0] || catalogFrames[0],
                      0
                    )
                  }
                  className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[13px] sm:text-[14px] font-bold text-[#10233E] shadow-sm transition-colors hover:bg-[#CBD5E1]"
                >
                  <span>Buka Virtual Try-On</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>

                <button
                  type="button"
                  onClick={() =>
                    handleOpen3DModalWithFrame(
                      filteredFrames[0] || catalogFrames[0],
                      0
                    )
                  }
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white/[0.08] px-5 text-[13px] sm:text-[14px] font-semibold text-white border border-white/20 transition-colors hover:bg-white/15"
                >
                  <Box className="h-4 w-4" />
                  <span>Inspeksi 3D 360°</span>
                </button>
              </div>
            </div>
          </div>
        </motion.section>

        {/* F. Feature Showcase + Cara Kerja (with whileInView Reveal & Scroll Parallax) */}
        <FeatureShowcase
          frames={catalogFrames}
          showcaseRef={studio3DRef}
          howItWorksRef={caraKerjaRef}
          onScrollHowItWorks={() =>
            caraKerjaRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            })
          }
          onOpenTryOn={handleOpenTryOnWithFrame}
          onOpen3DModal={handleOpen3DModalWithFrame}
        />
      </main>

      {/* Curved divider: Off-White -> Footer (Navy), reverse morph */}
      <CurvedDivider from="#F7F8FA" to="#10233E" reverse />

      {/* G. Deep Navy Editorial Footer */}
      <EditorialFooter
        onNavigateSection={handleNavChange}
        onOpenTryOn={() => handleOpenTryOnWithFrame(catalogFrames[0], 0)}
      />

      {/* FULL-FEATURED MODAL 3D VIEW (.GLB 360° Studio Inspector) */}
      <Frame3DModal
        isOpen={modal3DOpen}
        frame={active3DFrame}
        allFrames={catalogFrames}
        initialColorIdx={selected3DColorIdx}
        onSelectFrame={(nextFrame) => {
          setSelected3DFrameId(nextFrame.id);
          setSelected3DColorIdx(0);
        }}
        onSwitchToAR={(frameToTry, colorIdx) =>
          handleOpenTryOnWithFrame(frameToTry, colorIdx)
        }
        onClose={() => setModal3DOpen(false)}
      />

      {/* IMMERSIVE FULLSCREEN MODAL: Virtual Try-On Camera Studio (Untouched Core Component) */}
      <AnimatePresence>
        {tryOnModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#10233E]/70 p-3 sm:p-6 backdrop-blur-xl overflow-y-auto"
            onClick={() => setTryOnModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={SPRING_TRANSITION}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl"
            >
              <SpatialTryOnStudio
                key={`modal-${selectedTryOnFrameId}-${selectedTryOnColorIdx}`}
                frames={catalogFrames}
                initialFrameId={selectedTryOnFrameId}
                initialColorIdx={selectedTryOnColorIdx}
                onFrameCalibrationSaved={handleFrameCalibrationSaved}
                isModal={true}
                onClose={() => setTryOnModalOpen(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
