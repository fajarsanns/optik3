import { FACE_ENUM_TO_UI } from "@/lib/frameMapper";
import { formatRupiah } from "@/lib/utils";

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281368183073";

export function buildWhatsAppContactUrl(
  message = "Halo Kejora Optik, saya ingin bertanya tentang katalog frame. Bisa dibantu?"
) {
  const cleanNumber = String(WHATSAPP_NUMBER).replace(/[^\d]/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function formatFrameFaceShapes(frame) {
  if (
    Array.isArray(frame?.recommendedFaces) &&
    frame.recommendedFaces.length > 0
  ) {
    return frame.recommendedFaces.join(", ");
  }
  if (
    Array.isArray(frame?.recommendedFaceShapes) &&
    frame.recommendedFaceShapes.length > 0
  ) {
    return frame.recommendedFaceShapes
      .map((s) => FACE_ENUM_TO_UI[String(s).toUpperCase()] || s)
      .join(", ");
  }
  return frame?.primaryFace || "Semua Bentuk Wajah";
}

export function buildWhatsAppOrderUrl(frame, activeColor, options = {}) {
  const frameName = frame?.name || "Frame Kejora Optik";
  const colorName = activeColor?.name || frame?.colors?.[0]?.name || "Standar";
  const material = frame?.material || frame?.materialEnum || "-";
  const styleLabel = frame?.frameStyle ? ` (${frame.frameStyle})` : "";
  const faceShapes = formatFrameFaceShapes(frame);
  const rawPrice = options.totalPrice ?? frame?.price;
  const priceText =
    typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice > 0
      ? formatRupiah(rawPrice)
      : "Hubungi Admin";

  const lines = [
    "Halo Kejora Optik, saya ingin memesan frame kacamata berikut:",
    `• Nama Frame: ${frameName}`,
    `• Varian Warna: ${colorName}`,
    `• Material: ${material}${styleLabel}`,
    `• Cocok Wajah: ${faceShapes}`,
  ];

  if (options.lensName) {
    lines.push(`• Pilihan Lensa: ${options.lensName}`);
  }

  lines.push(`• Harga: ${priceText}`, "", "Apakah stoknya tersedia?");

  const message = encodeURIComponent(lines.join("\n"));
  const cleanNumber = String(WHATSAPP_NUMBER).replace(/[^\d]/g, "");
  return `https://wa.me/${cleanNumber}?text=${message}`;
}

export function openWhatsAppOrder(frame, activeColor, options = {}) {
  if (typeof window === "undefined" || !frame) return;
  const url = buildWhatsAppOrderUrl(frame, activeColor, options);
  window.open(url, "_blank", "noopener,noreferrer");
}
