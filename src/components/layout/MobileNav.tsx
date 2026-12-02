"use client";

import { useEffect, useId, useState } from "react";
import { NavLinks } from "@/components/layout/NavLinks";
import { siteConfig } from "@/config/site";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  // Esc дарахад хаагдана
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 items-center gap-2 rounded-button border-2 border-ink px-3 font-medium hover:bg-white"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
          {open ? (
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" />
          ) : (
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" />
          )}
        </svg>
        {open ? "Хаах" : "Цэс"}
      </button>

      <nav
        id={panelId}
        aria-label="Үндсэн цэс"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-bg px-4 pb-6"
      >
        <NavLinks
          onNavigate={close}
          className="flex flex-col"
          linkClassName="block border-b border-line py-4 text-lead font-medium hover:text-primary aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:underline-offset-4"
        />
        <a
          href={`tel:${siteConfig.contact.phone}`}
          className="mt-5 block text-lead font-medium underline underline-offset-4"
        >
          {siteConfig.contact.phoneDisplay}
        </a>
      </nav>
    </div>
  );
}
