import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ORDER_TYPE_LABELS, orderStatusLabel } from "@/lib/constants";
import type { AdminOrderRow } from "@/lib/data/admin";
import { formatDate, formatDateTime, formatMNT } from "@/lib/format";

/** Захиалгын жагсаалт: мөр бүр дэлгэрэнгүй рүү холбоос (жижиг дэлгэцэнд карт). */
export function OrderList({ orders }: { orders: AdminOrderRow[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/admin/zakhialga/${order.id}`}
            className="grid gap-x-6 gap-y-1 rounded-card border border-line bg-white p-4 hover:border-primary md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,12rem)_8rem_9rem] md:items-center"
          >
            <span className="font-display font-semibold">№{order.orderNo}</span>
            <span className="min-w-0">
              <span className="block font-medium break-words">
                {order.customerName} <span className="font-normal text-muted">{order.phone}</span>
              </span>
              <span className="block text-muted">
                {ORDER_TYPE_LABELS[order.type]}, {order.district}
              </span>
            </span>
            <span>
              <span className="block">{formatDate(order.preferredDate)}</span>
              <span className="block text-muted">Ирсэн: {formatDateTime(order.createdAt)}</span>
            </span>
            <span className="font-medium tabular-nums">{formatMNT(order.totalMnt)}</span>
            <span>
              <Badge tone={order.status}>{orderStatusLabel(order.status, order.type)}</Badge>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
