import Image from "next/image";
import { ProductArt } from "@/components/products/ProductArt";
import { ButtonLink } from "@/components/ui/Button";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/constants";
import type { Product } from "@/lib/data/products";
import { formatMNT } from "@/lib/format";

function volumeLabel(liters: number | null) {
  if (liters === null) return undefined;
  return `${new Intl.NumberFormat("mn-MN").format(liters)} л`;
}

export function ProductCard({ product, headingLevel = "h3" }: { product: Product; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const volume = volumeLabel(product.volumeLiters);

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-line bg-white">
      <div className="relative aspect-[4/3] bg-primary-tint">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
            className="object-cover"
          />
        ) : (
          <ProductArt category={product.category} label={volume} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-muted">{PRODUCT_CATEGORY_LABELS[product.category]}</p>
        <Heading className="font-sans text-lead font-semibold">{product.name}</Heading>
        {product.description ? <p className="text-muted">{product.description}</p> : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <p className="text-lead font-semibold tabular-nums">{formatMNT(product.priceMnt)}</p>
          <ButtonLink
            href={`/zakhialga?product=${product.slug}`}
            variant="secondary"
            aria-label={`${product.name} захиалах`}
          >
            Захиалах
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
