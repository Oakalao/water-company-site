import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

type Props = {
  page: number;
  total: number;
  pageSize: number;
  /** Хуудасны дугааргүй үндсэн URL-ийн параметрүүд */
  params: Record<string, string | undefined>;
  basePath: string;
};

export function Pagination({ page, total, pageSize, params, basePath }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
    if (target > 1) search.set("huudas", String(target));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <nav aria-label="Хуудаслалт" className="mt-8 flex flex-wrap items-center gap-3">
      {page > 1 ? (
        <Link href={href(page - 1)} className={buttonClasses({ variant: "secondary" })}>
          Өмнөх
        </Link>
      ) : null}
      <p className="text-muted">
        {page} / {pages} хуудас
      </p>
      {page < pages ? (
        <Link href={href(page + 1)} className={buttonClasses({ variant: "secondary" })}>
          Дараах
        </Link>
      ) : null}
    </nav>
  );
}

/** ?huudas= → 1-ээс их бүхэл тоо, буруу бол 1. */
export function parsePage(value: string | string[] | undefined): number {
  const page = typeof value === "string" ? Number(value) : 1;
  return Number.isInteger(page) && page > 0 && page < 10000 ? page : 1;
}
