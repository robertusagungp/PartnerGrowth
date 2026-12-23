import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "PartnerGrowth OS — Grow Your Business. Build Your Network.",
  description:
    "Platform produktivitas bisnis, manajemen relasi, pipeline penjualan, rekrutmen, produksi ALP, dan analitik untuk partner bisnis asuransi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen font-sans bg-[#f4f7fb] text-slate-900 selection:bg-blue-600/15 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
