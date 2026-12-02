"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";

type Props = {
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
};

/** Идэвхтэй хуудсыг aria-current-оор тэмдэглэнэ. */
export function NavLinks({ className, linkClassName, onNavigate }: Props) {
  const pathname = usePathname();

  return (
    <ul className={className}>
      {siteConfig.nav.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={linkClassName}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
