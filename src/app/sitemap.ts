import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Олон нийтийн хуудсууд (админ орохгүй)
const ROUTES: { path: string; changeFrequency: "daily" | "weekly" | "monthly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/uilchilgee", changeFrequency: "monthly", priority: 0.8 },
  { path: "/buteegdekhuun", changeFrequency: "weekly", priority: 0.9 },
  { path: "/zakhialga", changeFrequency: "monthly", priority: 0.9 },
  { path: "/asuult", changeFrequency: "monthly", priority: 0.6 },
  { path: "/kholboo-barikh", changeFrequency: "monthly", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: new URL(route.path, siteConfig.url).toString(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
