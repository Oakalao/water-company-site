import Link from "next/link";
import { ProductCard } from "@/components/products/ProductCard";
import { getActiveProducts } from "@/lib/data/products";

/** Нүүрэнд: савтай ус 3 + цэвэршүүлэгч 1. */
export async function FeaturedProducts() {
  const products = await getActiveProducts();
  const featured = [
    ...products.filter((p) => p.category === "water").slice(0, 3),
    ...products.filter((p) => p.category === "purifier").slice(0, 1),
  ];

  if (featured.length === 0) return null;

  return (
    <section aria-labelledby="products-title" className="border-y border-line bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="products-title" className="text-h3 font-semibold md:text-h2">
            Бүтээгдэхүүн
          </h2>
          <Link href="/buteegdekhuun" className="font-medium text-primary underline underline-offset-4">
            Бүх бүтээгдэхүүн үзэх
          </Link>
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <li key={product.id} className="flex">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
