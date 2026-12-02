import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { OrderForm, type OrderProduct } from "@/components/forms/OrderForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";
import { getActiveProducts } from "@/lib/data/products";

export const metadata: Metadata = pageMetadata({
  title: "Захиалга",
  description: "Ундны ус, ус цэвэршүүлэгч суурилуулалт, шүүлтүүр солих захиалга өгөх.",
  path: "/zakhialga",
});

// Suspense/searchParams-гүй статик хуудас: JS идэвхгүй үед ч форм шууд харагдана.
export default async function OrderPage() {
  const products = await getActiveProducts();
  const formProducts: OrderProduct[] = products.map(({ id, slug, name, category, priceMnt }) => ({
    id,
    slug,
    name,
    category,
    priceMnt,
  }));

  return (
    <>
      <PageHeader
        title="Захиалга өгөх"
        lead={`Формыг бөглөөд илгээнэ үү. Утсаар захиалах бол ${siteConfig.contact.phoneDisplay}.`}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
        <div className="max-w-3xl">
          <OrderForm products={formProducts} />
        </div>
      </div>
    </>
  );
}
