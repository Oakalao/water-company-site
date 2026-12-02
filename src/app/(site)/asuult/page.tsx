import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";
import { faqGroups } from "@/content/faq";

export const metadata: Metadata = pageMetadata({
  title: "Түгээмэл асуулт",
  description: "Хүргэлт, цэвэршүүлэгч, шүүлтүүр, төлбөрийн талаарх түгээмэл асуултууд.",
  path: "/asuult",
});

export default function FaqPage() {
  return (
    <>
      <PageHeader
        title="Түгээмэл асуулт"
        lead="Хүргэлт, цэвэршүүлэгч болон төлбөрийн талаар хамгийн их асуудаг зүйлс."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
        <div className="flex max-w-3xl flex-col gap-12">
          {faqGroups.map((group, index) => (
            <section key={group.title} aria-labelledby={`faq-group-${index}`}>
              <h2 id={`faq-group-${index}`} className="text-h4 font-semibold">
                {group.title}
              </h2>
              <div className="mt-4 border-t border-line">
                {group.items.map((item) => (
                  <details key={item.q} className="group border-b border-line">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-lead font-medium [&::-webkit-details-marker]:hidden">
                      <span>{item.q}</span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="mt-1.5 size-4 shrink-0 group-open:rotate-180"
                      >
                        <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </summary>
                    <p className="max-w-prose pb-5">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-14 max-w-prose border-t-2 border-ink pt-6">
          <h2 className="text-h4 font-semibold">Хариултаа олсонгүй юу?</h2>
          <p className="mt-3">
            <Link href="/kholboo-barikh" className="font-medium text-primary underline underline-offset-4">
              Бидэнд зурвас үлдээнэ үү
            </Link>{" "}
            эсвэл{" "}
            <a
              href={`tel:${siteConfig.contact.phone}`}
              className="font-medium text-primary underline underline-offset-4"
            >
              {siteConfig.contact.phoneDisplay}
            </a>{" "}
            дугаарт залгана уу.
          </p>
        </div>
      </div>
    </>
  );
}
