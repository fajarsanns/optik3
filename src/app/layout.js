import { Syne, Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "Kejora Optik — Virtual Try-On 3D & Katalog Frame Kacamata",
  description:
    "Jelajahi katalog frame kacamata 3D interaktif (.glb) 360° dan coba langsung di wajah Anda secara real-time bersama Kejora Optik.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${syne.variable} ${plusJakarta.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F7F8FA] text-[#10233E] selection:bg-[#10233E] selection:text-white">
        {children}
      </body>
    </html>
  );
}
