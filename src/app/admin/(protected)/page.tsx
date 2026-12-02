import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/OrderList";
import { getDashboard } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Тойм",
};

export default async function AdminHomePage() {
  const stats = await getDashboard();
  const cards = [
    { label: "Шинэ захиалга", value: stats.newOrders, href: "/admin/zakhialga?tolov=new" },
    { label: "Баталгаажсан, хийгдэх", value: stats.confirmedOrders, href: "/admin/zakhialga?tolov=confirmed" },
    { label: "Уншаагүй зурвас", value: stats.unreadMessages, href: "/admin/zurvas" },
    { label: "Идэвхтэй бүтээгдэхүүн", value: stats.activeProducts, href: "/admin/buteegdekhuun" },
  ];

  return (
    <div className="flex flex-col gap-10">
      <h1 className="text-h3 font-semibold">Тойм</h1>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <li key={card.href}>
            <Link
              href={card.href}
              className="flex h-full flex-col gap-1 rounded-card border border-line bg-white p-5 hover:border-primary"
            >
              <span className="font-display text-h2 font-semibold tabular-nums">{card.value}</span>
              <span className="font-medium">{card.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="recent-title">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="recent-title" className="text-h4 font-semibold">
            Сүүлийн шинэ захиалгууд
          </h2>
          <Link href="/admin/zakhialga" className="font-medium text-primary underline underline-offset-4">
            Бүх захиалга
          </Link>
        </div>
        <div className="mt-4">
          {stats.recentOrders.length > 0 ? (
            <OrderList orders={stats.recentOrders} />
          ) : (
            <p className="text-muted">Шинэ захиалга алга.</p>
          )}
        </div>
      </section>
    </div>
  );
}
