import type { Metadata } from "next";
import Link from "next/link";
import { setMessageRead } from "@/app/admin/(protected)/actions";
import { Pagination, parsePage } from "@/components/admin/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ADMIN_PAGE_SIZE, listMessages } from "@/lib/data/admin";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "Зурвас",
};

export default async function AdminMessagesPage({ searchParams }: PageProps<"/admin/zurvas">) {
  const params = await searchParams;
  const showAll = params.bugd === "1";
  const page = parsePage(params.huudas);
  const { rows, total } = await listMessages({ unreadOnly: !showAll, page });

  const backParams = new URLSearchParams();
  if (showAll) backParams.set("bugd", "1");
  if (page > 1) backParams.set("huudas", String(page));
  const back = backParams.size ? `/admin/zurvas?${backParams}` : "/admin/zurvas";

  const tabClass =
    "inline-flex min-h-11 items-center rounded-button border-2 border-ink px-4 font-medium hover:bg-white aria-[current=page]:bg-ink aria-[current=page]:text-white";

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-h3 font-semibold">Зурвас</h1>

      <nav aria-label="Зурвасын шүүлт">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link href="/admin/zurvas" aria-current={showAll ? undefined : "page"} className={tabClass}>
              Уншаагүй
            </Link>
          </li>
          <li>
            <Link href="/admin/zurvas?bugd=1" aria-current={showAll ? "page" : undefined} className={tabClass}>
              Бүгд
            </Link>
          </li>
        </ul>
      </nav>

      <p className="text-muted">Нийт {total} зурвас</p>

      {rows.length === 0 ? (
        <p>{showAll ? "Зурвас алга." : "Уншаагүй зурвас алга."}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((message) => (
            <li key={message.id}>
              <article
                aria-labelledby={`msg-${message.id}`}
                className={`rounded-card border bg-white p-5 ${message.isRead ? "border-line" : "border-2 border-primary"}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 id={`msg-${message.id}`} className="font-sans text-lead font-semibold">
                      {message.name}
                    </h2>
                    <p className="text-muted">{formatDateTime(message.createdAt)}</p>
                  </div>
                  {message.isRead ? null : <Badge tone="new">Шинэ</Badge>}
                </div>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <a href={`tel:${message.phone}`} className="font-medium text-primary underline underline-offset-4">
                    {message.phone}
                  </a>
                  {message.email ? (
                    <a
                      href={`mailto:${message.email}`}
                      className="font-medium break-all text-primary underline underline-offset-4"
                    >
                      {message.email}
                    </a>
                  ) : null}
                </p>
                {/* Хэрэглэгчийн текст: энгийн текстээр */}
                <p className="mt-4 max-w-prose break-words whitespace-pre-wrap">{message.message}</p>
                <form action={setMessageRead.bind(null, message.id, !message.isRead)} className="mt-4">
                  <input type="hidden" name="back" value={back} />
                  <Button type="submit" variant="secondary">
                    {message.isRead ? "Уншаагүй болгох" : "Уншсан болгох"}
                  </Button>
                </form>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={page}
        total={total}
        pageSize={ADMIN_PAGE_SIZE}
        basePath="/admin/zurvas"
        params={{ bugd: showAll ? "1" : undefined }}
      />
    </div>
  );
}
