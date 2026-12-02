"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
      <h1 className="text-h3 font-semibold md:text-h2">Хуудсыг ачаалж чадсангүй</h1>
      <p className="mt-4 max-w-prose text-lead">
        Түр зуурын алдаа гарлаа. Дахин оролдоно уу. Асуудал үргэлжилбэл{" "}
        <a href={`tel:${siteConfig.contact.phone}`} className="font-semibold underline underline-offset-4">
          {siteConfig.contact.phoneDisplay}
        </a>{" "}
        дугаарт залгаж захиална уу.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button onClick={() => retry()} size="lg">
          Дахин оролдох
        </Button>
        <Link href="/" className="font-medium text-primary underline underline-offset-4">
          Нүүр хуудас руу буцах
        </Link>
      </div>
    </div>
  );
}
