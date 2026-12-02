import { siteConfig } from "@/config/site";

// Түр нүүр хуудас — 5-р алхамд жинхэнэ агуулгаар солигдоно.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-start justify-center gap-4 px-4 py-24 max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold">{siteConfig.name}</h1>
      <p className="text-lg">{siteConfig.tagline}</p>
    </main>
  );
}
