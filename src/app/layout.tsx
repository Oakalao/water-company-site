import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Golos_Text, Unbounded } from "next/font/google";
import { siteConfig } from "@/config/site";
import { rootOpenGraph } from "@/lib/metadata";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["cyrillic", "latin"],
  variable: "--font-unbounded",
  display: "swap",
});

const golos = Golos_Text({
  subsets: ["cyrillic", "latin"],
  variable: "--font-golos",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: rootOpenGraph(),
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  // Хуудасны дэвсгэртэй ижил (хөтчийн хэрэгслийн мөр)
  themeColor: siteConfig.colors.bg,
};

/** site.ts-ийн өнгийг --brand-* CSS хувьсагч болгоно (primaryDark → --brand-primary-dark). */
function brandVariables(): CSSProperties {
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(siteConfig.colors)) {
    const kebab = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    vars[`--brand-${kebab}`] = value;
  }
  return vars as CSSProperties;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="mn"
      style={brandVariables()}
      className={`${unbounded.variable} ${golos.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
