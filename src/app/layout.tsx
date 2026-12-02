import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
