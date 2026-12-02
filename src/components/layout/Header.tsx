import Link from "next/link";
import { MobileNav } from "@/components/layout/MobileNav";
import { NavLinks } from "@/components/layout/NavLinks";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

export function Header() {
  return (
    <header className="relative z-30 border-b border-line bg-bg">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 md:py-4">
        <Link href="/" className="font-display text-lead font-semibold tracking-tight whitespace-nowrap">
          <span translate="no">{siteConfig.name}</span>
        </Link>

        <nav aria-label="Үндсэн цэс" className="hidden lg:block">
          <NavLinks
            className="flex items-center gap-8"
            linkClassName="py-2 font-medium whitespace-nowrap hover:text-primary aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:underline-offset-8"
          />
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={`tel:${siteConfig.contact.phone}`}
            className="hidden font-medium lg:inline"
          >
            {siteConfig.contact.phoneDisplay}
          </a>
          <ButtonLink href={siteConfig.orderCta.href}>
            {siteConfig.orderCta.label}
          </ButtonLink>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
