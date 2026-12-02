import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { OrderForm, type OrderProduct } from "@/components/forms/OrderForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";
import { ORDER_TYPES, type OrderType, type ProductCategory } from "@/lib/constants";
import { getActiveProducts } from "@/lib/data/products";
import { todayInUlaanbaatar } from "@/lib/format";
import { MAX_ORDER_DAYS_AHEAD, addDays } from "@/lib/validation/order";

export const metadata: Metadata = {
  title: "Захиалга",
  description: "Ундны ус, ус цэвэршүүлэгч суурилуулалт, шүүлтүүр солих захиалга өгөх.",
};

/** Бүтээгдэхүүнээс шууд ирсэн үед ямар үйлчилгээ сонгох. */
const TYPE_FOR_CATEGORY: Record<ProductCategory, OrderType> = {
  water: "delivery",
  purifier: "installation",
  filter: "filter_change",
};

export default function OrderPage({ searchParams }: PageProps<"/zakhialga">) {
  return (
    <>
      <PageHeader
        title="Захиалга өгөх"
        lead={`Формыг бөглөөд илгээнэ үү. Утсаар захиалах бол ${siteConfig.contact.phoneDisplay}.`}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
        <div className="max-w-3xl">
          <Suspense fallback={<p className="text-muted">Формыг ачаалж байна…</p>}>
            <OrderFormLoader searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function OrderFormLoader({ searchParams }: { searchParams: PageProps<"/zakhialga">["searchParams"] }) {
  const [params, products] = await Promise.all([searchParams, getActiveProducts()]);
  const typeParam = typeof params.type === "string" ? params.type : undefined;
  const productParam = typeof params.product === "string" ? params.product : undefined;

  const preselected = productParam ? products.find((p) => p.slug === productParam) : undefined;
  const initialType: OrderType = preselected
    ? TYPE_FOR_CATEGORY[preselected.category]
    : (ORDER_TYPES as readonly string[]).includes(typeParam ?? "")
      ? (typeParam as OrderType)
      : "delivery";

  // Өнөөдрийн огноо хүсэлт бүрт (prerender-д биш).
  await connection();
  const today = todayInUlaanbaatar();
  const formProducts: OrderProduct[] = products.map(({ id, name, category, priceMnt }) => ({
    id,
    name,
    category,
    priceMnt,
  }));

  return (
    <OrderForm
      products={formProducts}
      initialType={initialType}
      initialQuantities={preselected ? { [preselected.id]: 1 } : {}}
      minDate={today}
      maxDate={addDays(today, MAX_ORDER_DAYS_AHEAD)}
    />
  );
}
