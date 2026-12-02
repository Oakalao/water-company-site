import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

// Next metadata-г shallow merge хийдэг: хуудас openGraph тодорхойлбол root-ынх бүхэлдээ солигдоно.
// Тиймээс openGraph-ийн нийтлэг талбаруудыг энд нэг газар бүрдүүлнэ.
const openGraphBase = {
  type: "website",
  locale: "mn_MN",
  siteName: siteConfig.name,
} as const;

export function rootOpenGraph(): Metadata["openGraph"] {
  return {
    ...openGraphBase,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: "/",
  };
}

/** Олон нийтийн хуудасны title, description, canonical, Open Graph. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...openGraphBase, title: `${title} | ${siteConfig.name}`, description, url: path },
  };
}
