import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Хуудас олдсонгүй",
};

// Тохироогүй бүх URL-д. Client component импортлохгүй (бүх хуудсанд дагалддаг).
export default function NotFound() {
  const linkClass = "font-medium text-primary underline underline-offset-4";
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
      <Link href="/" className="font-display text-lead font-semibold">
        <span translate="no">{siteConfig.name}</span>
      </Link>
      <h1 className="mt-12 text-h3 font-semibold md:text-h2">Хуудас олдсонгүй</h1>
      <p className="mt-4 max-w-prose text-lead">
        Таны хайсан хуудас байхгүй эсвэл зөөгдсөн байна. Доорх холбоосоор үргэлжлүүлнэ үү.
      </p>
      <ul className="mt-8 flex flex-col gap-3">
        <li>
          <Link href="/" className={linkClass}>
            Нүүр хуудас
          </Link>
        </li>
        {siteConfig.nav.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={linkClass}>
              {item.label}
            </Link>
          </li>
        ))}
        <li>
          <Link href={siteConfig.orderCta.href} className={linkClass}>
            Захиалга өгөх
          </Link>
        </li>
      </ul>
    </main>
  );
}
