"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  ChevronDown,
  Compass,
  Glasses,
  Layers,
  Menu,
  ScanFace,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buildWhatsAppContactUrl } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

const KATALOG_MEGA_ITEMS = [
  {
    id: "Semua",
    title: "Semua Frame",
    subtitle: "Jelajahi seluruh katalog 3D Kejora Optik",
    icon: Glasses,
  },
  {
    id: "Rimless",
    title: "Rimless",
    subtitle: "Konstruksi tanpa bingkai ultra-ringan",
    icon: Sparkles,
  },
  {
    id: "Titanium",
    title: "Titanium",
    subtitle: "Material beta-titanium presisi tinggi",
    icon: Layers,
  },
  {
    id: "Terpopuler",
    title: "Terpopuler",
    subtitle: "Siluet unggulan favorit pengunjung",
    icon: Box,
  },
];

const TRYON_MEGA_ITEMS = [
  {
    action: "open-tryon",
    title: "Scan Wajah",
    subtitle: "Coba frame langsung lewat kamera AR real-time",
    icon: ScanFace,
  },
  {
    action: "open-3d",
    title: "Inspeksi 3D 360°",
    subtitle: "Putar & perbesar detail engsel model .glb",
    icon: Box,
  },
  {
    action: "scroll-recommend",
    title: "Filter Bentuk Wajah",
    subtitle: "Saran otomatis wajah Oval, Bulat, Kotak & Hati",
    icon: Sparkles,
  },
  {
    action: "scroll-how",
    title: "Cara Kerja Fitting",
    subtitle: "Pelajari 3 langkah kalibrasi biometrik wajah",
    icon: Compass,
  },
];

export default function FloatingNavbar({
  activeTab = "katalog",
  onTabChange,
  onQuickCategorySelect,
  onOpenTryOn,
  onOpen3DStudio,
  onScrollRecommend,
  isRevealed = true,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null); // "katalog" | "virtual-tryon" | null
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const openDropdown = (menuKey) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setHoveredMenu(menuKey);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setHoveredMenu(null);
    }, 130);
  };

  const handleTryOnDropdownAction = (action) => {
    setHoveredMenu(null);
    setMobileMenuOpen(false);
    if (action === "open-tryon") {
      onOpenTryOn?.();
    } else if (action === "open-3d") {
      onOpen3DStudio?.();
    } else if (action === "scroll-recommend") {
      onScrollRecommend?.();
    } else if (action === "scroll-how") {
      onTabChange?.("cara-kerja");
    }
  };

  return (
    <header
      onMouseLeave={scheduleCloseDropdown}
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300 ease-out",
        isScrolled
          ? "bg-white/90 backdrop-blur-sm border-b border-slate-200/80 py-3"
          : "bg-transparent border-b border-transparent py-5"
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 will-change-transform"
      >
        {/* Left: Brand Mark Kejora Optik */}
        <button
          type="button"
          onClick={() => {
            setHoveredMenu(null);
            onTabChange?.("hero");
          }}
          className={cn(
            "group flex items-center gap-2.5 rounded-full py-1 pr-2 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]",
            isScrolled ? "text-[#10233E]" : "text-white"
          )}
        >
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-105",
              isScrolled
                ? "bg-[#10233E] text-white shadow-sm"
                : "bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm"
            )}
          >
            <img
              src="/kejora-logo-icon-dark.svg"
              alt="Kejora Optik"
              width={22}
              height={22}
              className="h-[22px] w-[22px] shrink-0 object-contain"
            />
          </span>
          <span className="font-display-editorial text-[17px] sm:text-[18px] font-extrabold tracking-[-0.025em]">
            Kejora Optik
          </span>
        </button>

        {/* Center: Navigation Links with Hover Mega-Menu Triggers */}
        <nav
          aria-label="Navigasi Utama Kejora Optik"
          className="hidden md:flex items-center gap-1 lg:gap-2"
        >
          {/* 1. Katalog (with Hover Mega-Dropdown) */}
          <div
            className="relative"
            onMouseEnter={() => openDropdown("katalog")}
          >
            <button
              type="button"
              aria-expanded={hoveredMenu === "katalog"}
              onClick={() => {
                setHoveredMenu(null);
                onTabChange?.("katalog");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] lg:text-[14px] font-semibold transition-colors duration-200",
                isScrolled
                  ? activeTab === "katalog" || hoveredMenu === "katalog"
                    ? "bg-[#10233E]/[0.06] text-[#10233E]"
                    : "text-[#10233E] hover:bg-[#10233E]/[0.06]"
                  : hoveredMenu === "katalog"
                  ? "bg-white/15 text-white"
                  : "text-white hover:bg-white/10"
              )}
            >
              <span>Katalog</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  hoveredMenu === "katalog" && "rotate-180"
                )}
              />
            </button>
          </div>

          {/* 2. Virtual Try-On (with Hover Mega-Dropdown) */}
          <div
            className="relative"
            onMouseEnter={() => openDropdown("virtual-tryon")}
          >
            <button
              type="button"
              aria-expanded={hoveredMenu === "virtual-tryon"}
              onClick={() => {
                setHoveredMenu(null);
                onTabChange?.("virtual-tryon");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] lg:text-[14px] font-semibold transition-colors duration-200",
                isScrolled
                  ? activeTab === "virtual-tryon" ||
                    hoveredMenu === "virtual-tryon"
                    ? "bg-[#10233E]/[0.06] text-[#10233E]"
                    : "text-[#10233E] hover:bg-[#10233E]/[0.06]"
                  : hoveredMenu === "virtual-tryon"
                  ? "bg-white/15 text-white"
                  : "text-white hover:bg-white/10"
              )}
            >
              <span>Virtual Try-On</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  hoveredMenu === "virtual-tryon" && "rotate-180"
                )}
              />
            </button>
          </div>

          {/* 3. 3D Studio */}
          <button
            type="button"
            onMouseEnter={() => setHoveredMenu(null)}
            onClick={() => onTabChange?.("studio-3d")}
            className={cn(
              "rounded-full px-4 py-2 text-[13px] lg:text-[14px] font-semibold transition-colors duration-200",
              isScrolled
                ? activeTab === "studio-3d"
                  ? "bg-[#10233E]/[0.06] text-[#10233E]"
                  : "text-[#10233E] hover:bg-[#10233E]/[0.06]"
                : "text-white hover:bg-white/10"
            )}
          >
            3D Studio
          </button>

          {/* 4. Cara Kerja */}
          <button
            type="button"
            onMouseEnter={() => setHoveredMenu(null)}
            onClick={() => onTabChange?.("cara-kerja")}
            className={cn(
              "rounded-full px-4 py-2 text-[13px] lg:text-[14px] font-semibold transition-colors duration-200",
              isScrolled
                ? activeTab === "cara-kerja"
                  ? "bg-[#10233E]/[0.06] text-[#10233E]"
                  : "text-[#10233E] hover:bg-[#10233E]/[0.06]"
                : "text-white hover:bg-white/10"
            )}
          >
            Cara Kerja
          </button>

          <a
            href={buildWhatsAppContactUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] lg:text-[14px] font-semibold transition-colors duration-200",
              isScrolled
                ? "text-[#10233E] hover:bg-[#10233E]/[0.06]"
                : "text-white hover:bg-white/10"
            )}
          >
            <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
            <span>Hubungi WhatsApp</span>
          </a>
        </nav>

        {/* Right: Prominent CTA Pill + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenTryOn}
            className={cn(
              "group inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13px] font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5B8A]",
              isScrolled
                ? "bg-[#10233E] text-white shadow-[0_6px_20px_rgba(16,35,62,0.18)] hover:bg-[#3B5B8A]"
                : "bg-white text-[#10233E] shadow-[0_8px_24px_rgba(0,0,0,0.18)] hover:bg-[#CBD5E1]"
            )}
          >
            <span>Mulai Try-On</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Tutup Menu" : "Buka Menu"}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={cn(
              "flex md:hidden h-10 w-10 items-center justify-center rounded-full transition-colors",
              isScrolled
                ? "bg-[#10233E]/[0.06] text-[#10233E]"
                : "bg-white/15 text-white ring-1 ring-white/25"
            )}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4 stroke-[2.2]" />
            ) : (
              <Menu className="h-4 w-4 stroke-[2.2]" />
            )}
          </button>
        </div>
      </motion.div>

      {/* Desktop Hover Mega-Menu / Dropdown Panel */}
      <AnimatePresence>
        {hoveredMenu && (
          <motion.div
            key={hoveredMenu}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => openDropdown(hoveredMenu)}
            onMouseLeave={scheduleCloseDropdown}
            className="hidden md:block absolute inset-x-0 top-full pt-2"
          >
            <div className="mx-auto max-w-3xl px-6">
              <div className="rounded-3xl bg-white/95 p-4 backdrop-blur-sm shadow-[0_24px_60px_rgba(16,35,62,0.16)] border border-slate-200/80">
                <div className="mb-2.5 flex items-center justify-between px-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5B8A]">
                    {hoveredMenu === "katalog"
                      ? "Kategori Cepat Katalog 3D"
                      : "Pengalaman Virtual Try-On & AR"}
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Kejora Optik Studio
                  </span>
                </div>

                {hoveredMenu === "katalog" ? (
                  <div className="grid grid-cols-2 gap-2">
                    {KATALOG_MEGA_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setHoveredMenu(null);
                            onQuickCategorySelect?.(item.id);
                          }}
                          className="group flex items-start gap-3.5 rounded-2xl p-3 text-left transition-colors hover:bg-[#F7F8FA]"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#10233E] ring-1 ring-[#CBD5E1]/70 transition-colors group-hover:bg-[#10233E] group-hover:text-white">
                            <Icon className="h-4 w-4 stroke-[1.9]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="flex items-center justify-between text-[13px] font-bold text-[#10233E]">
                              {item.title}
                              <ArrowRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 text-[#3B5B8A] transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0" />
                            </span>
                            <span className="mt-0.5 block text-[12px] text-[#64748B]">
                              {item.subtitle}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {TRYON_MEGA_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.action}
                          type="button"
                          onClick={() => handleTryOnDropdownAction(item.action)}
                          className="group flex items-start gap-3.5 rounded-2xl p-3 text-left transition-colors hover:bg-[#F7F8FA]"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#10233E] ring-1 ring-[#CBD5E1]/70 transition-colors group-hover:bg-[#3B5B8A] group-hover:text-white">
                            <Icon className="h-4 w-4 stroke-[1.9]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="flex items-center justify-between text-[13px] font-bold text-[#10233E]">
                              {item.title}
                              <ArrowRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 text-[#3B5B8A] transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0" />
                            </span>
                            <span className="mt-0.5 block text-[12px] text-[#64748B]">
                              {item.subtitle}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Collapsible Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden mx-4 mt-3 rounded-3xl bg-white/95 p-4 text-[#10233E] backdrop-blur-sm shadow-[0_20px_50px_rgba(16,35,62,0.18)] border border-slate-200/80"
          >
            <div className="space-y-1">
              {[
                { id: "katalog", label: "Katalog Frame" },
                { id: "virtual-tryon", label: "Virtual Try-On" },
                { id: "studio-3d", label: "3D Studio" },
                { id: "cara-kerja", label: "Cara Kerja" },
              ].map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onTabChange?.(nav.id);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-[14px] font-semibold text-[#10233E] hover:bg-[#F7F8FA]"
                >
                  <span>{nav.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#3B5B8A]" />
                </button>
              ))}
              <a
                href={buildWhatsAppContactUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-[14px] font-semibold text-[#10233E] hover:bg-[#F7F8FA]"
              >
                <span className="inline-flex items-center gap-2">
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                  Hubungi WhatsApp
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#3B5B8A]" />
              </a>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-200/80 flex flex-wrap gap-1.5">
              {KATALOG_MEGA_ITEMS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onQuickCategorySelect?.(cat.id);
                  }}
                  className="rounded-full bg-[#F7F8FA] px-3 py-1 text-[11px] font-semibold text-[#3B5B8A] border border-[#CBD5E1]/70"
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
