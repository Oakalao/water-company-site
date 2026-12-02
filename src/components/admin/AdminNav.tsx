"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Тойм" },
  { href: "/admin/zakhialga", label: "Захиалга" },
  { href: "/admin/zurvas", label: "Зурвас" },
  { href: "/admin/buteegdekhuun", label: "Бүтээгдэхүүн" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Админы цэс" className="border-b border-line bg-white">
      <ul className="mx-auto flex w-full max-w-6xl flex-wrap gap-x-1 px-2">
        {ITEMS.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="inline-flex min-h-11 items-center border-b-3 border-transparent px-2 font-medium hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
