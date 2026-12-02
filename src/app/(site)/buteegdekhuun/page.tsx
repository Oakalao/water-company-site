import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/products/ProductCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS, type ProductCategory } from "@/lib/constants";
import { getActiveProducts } from "@/lib/data/products";

export const metadata: Metadata = pageMetadata({
  title: "Бүтээгдэхүүн",
  description: "Савтай ундны ус, ус цэвэршүүлэгч төхөөрөмж, сэлбэг шүүлтүүр.",
  path: "/buteegdekhuun",
});

function parseCategory(value: string | string[] | undefined): ProductCategory | null {
  return typeof value === "string" && (PRODUCT_CATEGORIES as readonly string[]).includes(value)
    ? (value as ProductCategory)
    : null;
}

export default function ProductsPage({ searchParams }: PageProps<"/buteegdekhuun">) {
  return (
    <>
      <PageHeader
        title="Бүтээгдэхүүн"
        lead="Савтай ундны ус, гэрийн ус цэвэршүүлэгч болон сэлбэг шүүлтүүр. Захиалахдаа тоо ширхэгээ сонгоно."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
        <Suspense fallback={<p className="text-muted">Бүтээгдэхүүнийг ачаалж байна…</p>}>
          <ProductCatalog searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function ProductCatalog({ searchParams }: { searchParams: PageProps<"/buteegdekhuun">["searchParams"] }) {
  const [{ angilal }, products] = await Promise.all([searchParams, getActiveProducts()]);
  const active = parseCategory(angilal);
  const visible = active ? products.filter((p) => p.category === active) : products;

  const filters: { href: string; label: string; current: boolean }[] = [
    { href: "/buteegdekhuun", label: "Бүгд", current: active === null },
    ...PRODUCT_CATEGORIES.map((category) => ({
      href: `/buteegdekhuun?angilal=${category}`,
      label: PRODUCT_CATEGORY_LABELS[category],
      current: active === category,
    })),
  ];

  return (
    <>
      <nav aria-label="Ангиллаар шүүх">
        <ul className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <li key={filter.href}>
              <Link
                href={filter.href}
                scroll={false}
                aria-current={filter.current ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-button border-2 border-ink px-4 font-medium hover:bg-white aria-[current=page]:bg-ink aria-[current=page]:text-white"
              >
                {filter.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {visible.length === 0 ? (
        <div className="mt-10 max-w-prose rounded-card border border-line bg-white p-6">
          <h2 className="font-sans text-lead font-semibold">Энэ ангилалд одоогоор бүтээгдэхүүн алга</h2>
          <p className="mt-2">
            Өөр ангилал сонгох эсвэл{" "}
            <a href={`tel:${siteConfig.contact.phone}`} className="font-medium text-primary underline underline-offset-4">
              {siteConfig.contact.phoneDisplay}
            </a>{" "}
            дугаарт залгаж лавлана уу.
          </p>
        </div>
      ) : (
        PRODUCT_CATEGORIES.filter((category) => visible.some((p) => p.category === category)).map((category) => (
          <section key={category} aria-labelledby={`cat-${category}`} className="mt-12">
            <h2 id={`cat-${category}`} className="text-h4 font-semibold">
              {PRODUCT_CATEGORY_LABELS[category]}
            </h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visible
                .filter((p) => p.category === category)
                .map((product) => (
                  <li key={product.id} className="flex">
                    <ProductCard product={product} />
                  </li>
                ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
