"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { cn, SPRING_TRANSITION } from "@/lib/utils";
import { buildWhatsAppContactUrl } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

const FAQ_ITEMS = [
  {
    q: "Apakah foto atau video wajah saya disimpan ke server?",
    a: "Tidak. Pelacakan landmark wajah berjalan lokal secara real-time di dalam browser Anda menggunakan WebGL & AI FaceMesh sehingga privasi wajah tetap terjaga.",
  },
  {
    q: "Bagaimana cara memutar model kacamata 3D (.glb) 360°?",
    a: "Klik tombol '3D View' pada kartu katalog mana pun atau langsung geser kacamata di Hero Section menggunakan mouse maupun sentuhan jari.",
  },
  {
    q: "Bagaimana cara menambahkan katalog model 3D .glb baru?",
    a: "Buka halaman Admin Katalog untuk mengunggah file .glb baru, menentukan rekomendasi bentuk wajah, serta menyimpan kalibrasi posisi 3D ke database MySQL.",
  },
];

export default function EditorialFooter({ onNavigateSection, onOpenTryOn }) {
  const [showFaq, setShowFaq] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  return (
    <motion.footer
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#10233E] px-4 pt-6 pb-10 text-white sm:px-8 lg:pt-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Top Editorial Banner inside Footer */}
        <div className="grid grid-cols-1 gap-8 pb-10 border-b border-white/10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15">
                <img
                  src="/kejora-logo-icon-dark.svg"
                  alt="Kejora Optik"
                  width={22}
                  height={22}
                  className="h-[22px] w-[22px] shrink-0 object-contain"
                />
              </span>
              <span className="font-display-editorial text-[22px] font-bold tracking-[-0.025em] text-white">
                Kejora Optik
              </span>
            </div>

            <p className="max-w-lg text-[14px] sm:text-[15px] leading-relaxed text-[#CBD5E1]/85">
              Studio katalog kacamata interaktif 3D (.glb) & Virtual Try-On
              berbasis AI Face Landmark Tracking — dirancang untuk membantu Anda
              menemukan proporsi bingkai paling ideal secara presisi.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end items-start sm:items-center gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={SPRING_TRANSITION}
              onClick={onOpenTryOn}
              className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-white px-6 text-[13px] font-bold text-[#10233E] shadow-sm transition-colors hover:bg-[#CBD5E1]"
            >
              <span>Mulai Virtual Try-On</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
            </motion.button>
          </div>
        </div>

        {/* Navigation Links Row: Katalog, Virtual Try-On, Admin Katalog, FAQ */}
        <div className="py-7 flex flex-wrap items-center justify-between gap-4">
          <nav
            aria-label="Navigasi Footer Kejora Optik"
            className="flex flex-wrap items-center gap-2 sm:gap-5 text-[13px] sm:text-[14px] font-semibold"
          >
            <button
              type="button"
              onClick={() => onNavigateSection?.("katalog")}
              className="rounded-full px-3 py-1.5 text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white"
            >
              Katalog
            </button>

            <button
              type="button"
              onClick={onOpenTryOn}
              className="rounded-full px-3 py-1.5 text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white"
            >
              Virtual Try-On
            </button>

            <a
              href={buildWhatsAppContactUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
              <span>Hubungi WhatsApp</span>
            </a>

            <button
              type="button"
              aria-expanded={showFaq}
              onClick={() => setShowFaq((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors",
                showFaq
                  ? "bg-[#3B5B8A] text-white"
                  : "bg-white/10 text-[#CBD5E1] hover:bg-white/15 hover:text-white"
              )}
            >
              <span>FAQ</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  showFaq && "rotate-180"
                )}
              />
            </button>
          </nav>
        </div>

        {/* Expandable Inline FAQ Drawer */}
        <AnimatePresence>
          {showFaq && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mb-7 grid grid-cols-1 gap-3 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10 md:grid-cols-3">
                {FAQ_ITEMS.map((item, idx) => {
                  const active = openFaqIdx === idx;
                  return (
                    <div
                      key={item.q}
                      onClick={() => setOpenFaqIdx(idx)}
                      className={cn(
                        "cursor-pointer rounded-xl p-4 transition-colors",
                        active
                          ? "bg-[#3B5B8A]/30 ring-1 ring-[#CBD5E1]/30"
                          : "bg-white/[0.02] hover:bg-white/[0.06]"
                      )}
                    >
                      <h4 className="text-[13px] font-semibold text-white">
                        {item.q}
                      </h4>
                      <p className="mt-2 text-[12px] leading-relaxed text-[#CBD5E1]/80">
                        {item.a}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Copyright */}
        <div className="flex flex-col gap-2 pt-6 border-t border-white/10 sm:flex-row sm:items-center sm:justify-between text-[12px] text-[#CBD5E1]/60">
          <p>
            © {new Date().getFullYear()} Kejora Optik — Virtual Try-On 3D &
            Katalog Frame Kacamata. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-[#CBD5E1]/45">
            Eksplorasi Katalog & Fitting 3D Interaktif
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
