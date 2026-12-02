import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/OrderList";
import { Pagination, parsePage } from "@/components/admin/Pagination";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ORDER_STATUSES, ORDER_TYPES, ORDER_TYPE_LABELS, type OrderStatus } from "@/lib/constants";
import { ADMIN_PAGE_SIZE, listOrders } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Захиалга",
};

const STATUS_FILTER_LABELS: Record<OrderStatus, string> = {
  new: "Шинэ",
  confirmed: "Баталгаажсан",
  completed: "Хүргэгдсэн / суурилуулсан",
  cancelled: "Цуцлагдсан",
};

function pick<T extends string>(value: string | string[] | undefined, allowed: readonly T[]): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/zakhialga">) {
  const params = await searchParams;
  const status = pick(params.tolov, ORDER_STATUSES);
  const type = pick(params.torol, ORDER_TYPES);
  const page = parsePage(params.huudas);
  const { rows, total } = await listOrders({ status, type, page });

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-h3 font-semibold">Захиалга</h1>

      {/* GET форм: JS-гүй ажиллана, URL-д хадгалагдана */}
      <form method="get" className="grid items-end gap-4 rounded-card border border-line bg-white p-4 sm:grid-cols-[1fr_1fr_auto]">
        <Select
          name="tolov"
          label="Төлөв"
          placeholder="Бүх төлөв"
          optionalNote={false}
          options={ORDER_STATUSES.map((s) => ({ value: s, label: STATUS_FILTER_LABELS[s] }))}
          defaultValue={status ?? ""}
        />
        <Select
          name="torol"
          label="Төрөл"
          placeholder="Бүх төрөл"
          optionalNote={false}
          options={ORDER_TYPES.map((t) => ({ value: t, label: ORDER_TYPE_LABELS[t] }))}
          defaultValue={type ?? ""}
        />
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit">Шүүх</Button>
          {status || type ? (
            <Link href="/admin/zakhialga" className="font-medium text-primary underline underline-offset-4">
              Цэвэрлэх
            </Link>
          ) : null}
        </div>
      </form>

      <p className="text-muted" aria-live="polite">
        Нийт {total} захиалга
      </p>

      {rows.length > 0 ? (
        <OrderList orders={rows} />
      ) : (
        <p>Энэ шүүлтэд тохирох захиалга алга.</p>
      )}

      <Pagination
        page={page}
        total={total}
        pageSize={ADMIN_PAGE_SIZE}
        basePath="/admin/zakhialga"
        params={{ tolov: status, torol: type }}
      />
    </div>
  );
}
