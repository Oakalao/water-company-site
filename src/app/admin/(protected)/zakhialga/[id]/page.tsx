import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateOrderStatus } from "@/app/admin/(protected)/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ORDER_STATUSES, ORDER_TYPE_LABELS, TIME_SLOT_LABELS, orderStatusLabel } from "@/lib/constants";
import { getOrder } from "@/lib/data/admin";
import { formatDate, formatDateTime, formatMNT } from "@/lib/format";

export const metadata: Metadata = {
  title: "Захиалгын дэлгэрэнгүй",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminOrderPage({ params, searchParams }: PageProps<"/admin/zakhialga/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();
  const order = await getOrder(id);
  if (!order) notFound();

  const saved = query.hadgalsan === "1";
  const failed = typeof query.aldaa === "string";

  return (
    <div className="flex flex-col gap-8">
      <p>
        <Link href="/admin/zakhialga" className="font-medium text-primary underline underline-offset-4">
          Захиалгын жагсаалт руу буцах
        </Link>
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-h3 font-semibold">Захиалга №{order.orderNo}</h1>
        <Badge tone={order.status}>{orderStatusLabel(order.status, order.type)}</Badge>
      </div>

      {saved ? (
        <p role="status" className="rounded-card border-2 border-primary bg-white p-4 font-semibold">
          Төлөв шинэчлэгдлээ.
        </p>
      ) : null}
      {failed ? (
        <p role="alert" className="rounded-card border-2 border-danger bg-white p-4 font-semibold text-danger">
          Төлөвийг хадгалж чадсангүй. Дахин оролдоно уу.
        </p>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-8">
          <section aria-labelledby="customer-title" className="rounded-card border border-line bg-white p-5">
            <h2 id="customer-title" className="text-h4 font-semibold">
              Захиалагч
            </h2>
            <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <dt className="text-muted">Нэр</dt>
              <dd>{order.customerName}</dd>
              <dt className="text-muted">Утас</dt>
              <dd>
                <a href={`tel:${order.phone}`} className="font-medium text-primary underline underline-offset-4">
                  {order.phone}
                </a>
              </dd>
              <dt className="text-muted">Үйлчилгээ</dt>
              <dd>{ORDER_TYPE_LABELS[order.type]}</dd>
              <dt className="text-muted">Дүүрэг</dt>
              <dd>{order.district}</dd>
              <dt className="text-muted">Хаяг</dt>
              <dd className="break-words whitespace-pre-wrap">{order.address}</dd>
              <dt className="text-muted">Хүссэн огноо</dt>
              <dd>
                {formatDate(order.preferredDate)}
                {order.timeSlot ? `, ${TIME_SLOT_LABELS[order.timeSlot]}` : ", аль ч цагт"}
              </dd>
              <dt className="text-muted">Тэмдэглэл</dt>
              {/* Хэрэглэгчийн текст: энгийн текстээр (HTML болгохгүй) */}
              <dd className="break-words whitespace-pre-wrap">{order.note ?? "Байхгүй"}</dd>
              <dt className="text-muted">Ирсэн</dt>
              <dd>{formatDateTime(order.createdAt)}</dd>
            </dl>
          </section>

          <section aria-labelledby="items-title" className="rounded-card border border-line bg-white p-5">
            <h2 id="items-title" className="text-h4 font-semibold">
              Бараа
            </h2>
            {order.items.length > 0 ? (
              <ul className="mt-4 flex flex-col divide-y divide-line">
                {order.items.map((item) => (
                  <li key={item.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
                    <span>
                      <span className="block font-medium">{item.productName}</span>
                      <span className="block text-muted">
                        {item.quantity} × {formatMNT(item.unitPriceMnt)}
                      </span>
                    </span>
                    <span className="font-medium tabular-nums">{formatMNT(item.quantity * item.unitPriceMnt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-muted">Бараа сонгоогүй (мастер очиж зөвлөнө).</p>
            )}
            <p className="mt-4 flex justify-between border-t-2 border-ink pt-4 text-lead font-semibold">
              <span>Нийт</span>
              <span className="tabular-nums">{formatMNT(order.totalMnt)}</span>
            </p>
          </section>
        </div>

        <section aria-labelledby="status-title" className="self-start rounded-card border border-line bg-white p-5">
          <h2 id="status-title" className="text-h4 font-semibold">
            Төлөв солих
          </h2>
          <form action={updateOrderStatus.bind(null, order.id)} className="mt-4 flex flex-col gap-4">
            <Select
              name="status"
              label="Шинэ төлөв"
              options={ORDER_STATUSES.map((s) => ({ value: s, label: orderStatusLabel(s, order.type) }))}
              defaultValue={order.status}
              required
            />
            <Button type="submit">Хадгалах</Button>
          </form>
          <p className="mt-4 text-muted">Сүүлд өөрчилсөн: {formatDateTime(order.updatedAt)}</p>
        </section>
      </div>
    </div>
  );
}
