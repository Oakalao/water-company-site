import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import "./globals.css";

// Фонт (next/font, кирилл) болон Header/Footer-ыг дизайн системийн алхамд нэмнэ.

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
