import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductArt } from "@/components/products/ProductArt";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/constants";
import { listAllProducts } from "@/lib/data/admin";
import { formatMNT } from "@/lib/format";

export const metadata: Metadata = {
  title: "Бүтээгдэхүүн",
};

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/buteegdekhuun">) {
  const [params, products] = await Promise.all([searchParams, listAllProducts()]);
  const notice = params.hadgalsan === "1" ? "Хадгаллаа." : params.ustgasan === "1" ? "Бүтээгдэхүүн устгагдлаа." : null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h3 font-semibold">Бүтээгдэхүүн</h1>
        <ButtonLink href="/admin/buteegdekhuun/shine">Шинэ бүтээгдэхүүн</ButtonLink>
      </div>

      {notice ? (
        <p role="status" className="rounded-card border-2 border-primary bg-white p-4 font-semibold">
          {notice}
        </p>
      ) : null}

      {products.length === 0 ? (
        <p>Бүтээгдэхүүн алга.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {products.map((product) => (
            <li key={product.id}>
              <Link
                href={`/admin/buteegdekhuun/${product.id}`}
                className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-4 rounded-card border border-line bg-white p-3 hover:border-primary md:grid-cols-[4.5rem_minmax(0,1fr)_10rem_8rem_7rem]"
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-input bg-primary-tint">
                  {product.imageUrl ? (
                    <Image src={product.imageUrl} alt="" fill sizes="72px" className="object-cover" />
                  ) : (
                    <ProductArt category={product.category} />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block font-medium">{product.name}</span>
                  <span className="block text-muted">{product.slug}</span>
                </span>
                <span className="col-start-2 md:col-start-auto">{PRODUCT_CATEGORY_LABELS[product.category]}</span>
                <span className="col-start-2 font-medium tabular-nums md:col-start-auto">{formatMNT(product.priceMnt)}</span>
                <span className="col-start-2 md:col-start-auto">
                  <Badge tone={product.isActive ? "confirmed" : "cancelled"}>
                    {product.isActive ? "Идэвхтэй" : "Идэвхгүй"}
                  </Badge>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
