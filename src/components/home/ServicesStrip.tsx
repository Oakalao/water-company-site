import Link from "next/link";
import { services } from "@/content/services";
import { formatMNT } from "@/lib/format";

/** Үйлчилгээг ижил карт биш, хэвтээ туузаар (мөр бүр нэг үйлчилгээ). */
export function ServicesStrip() {
  return (
    <section aria-labelledby="services-title" className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
      <h2 id="services-title" className="text-h3 font-semibold md:text-h2">
        Үйлчилгээ
      </h2>
      <ul className="mt-8 border-t-2 border-ink">
        {services.map((service) => (
          <li
            key={service.type}
            className="grid gap-3 border-b border-line py-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto] md:items-baseline md:gap-10 md:py-8"
          >
            <h3 className="text-h4 font-semibold">{service.title}</h3>
            <div className="max-w-prose">
              <p>{service.summary}</p>
              <p className="mt-2 text-muted">Хугацаа: {service.duration}</p>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 md:flex-col md:items-end md:text-right">
              <p className="font-semibold whitespace-nowrap">{formatMNT(service.priceFrom)}-с эхэлнэ</p>
              <Link href={`/uilchilgee#${service.type}`} className="font-medium text-primary underline underline-offset-4">
                {service.title}: дэлгэрэнгүй
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
