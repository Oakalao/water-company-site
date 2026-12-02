import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { coverageNote, services } from "@/content/services";
import { formatMNT } from "@/lib/format";

export const metadata: Metadata = pageMetadata({
  title: "Үйлчилгээ",
  description: "Ундны ус хүргэлт, ус цэвэршүүлэгч суурилуулалт, шүүлтүүр солих үйлчилгээ.",
  path: "/uilchilgee",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        title="Үйлчилгээ"
        lead="Ундны ус хүргэхээс эхлээд гэрийн ус цэвэршүүлэгч суурилуулах, шүүлтүүр солих хүртэл."
      />
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 md:pb-24">
        {services.map((service) => (
          <section
            key={service.type}
            id={service.type}
            aria-labelledby={`${service.type}-title`}
            className="grid scroll-mt-24 gap-8 border-b border-line py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:gap-16 md:py-16"
          >
            <div className="max-w-prose">
              <h2 id={`${service.type}-title`} className="text-h3 font-semibold">
                {service.title}
              </h2>
              <p className="mt-4 text-lead">{service.summary}</p>
              <h3 className="mt-8 font-sans text-body font-semibold">Үйлчилгээнд багтсан</h3>
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 marker:text-primary">
                {service.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-5 self-start rounded-card border border-line bg-white p-6">
              <dl className="flex flex-col gap-5">
                <div>
                  <dt className="text-muted">Үнэ</dt>
                  <dd className="text-lead font-semibold">{formatMNT(service.priceFrom)}-с эхэлнэ</dd>
                  <dd className="text-muted">{service.priceNote}</dd>
                </div>
                <div>
                  <dt className="text-muted">Хугацаа</dt>
                  <dd className="font-medium">{service.duration}</dd>
                </div>
              </dl>
              <ButtonLink href={`/zakhialga?type=${service.type}`} className="w-full">
                Захиалах
              </ButtonLink>
            </div>
          </section>
        ))}
        <p className="mt-10 max-w-prose text-muted">{coverageNote}</p>
      </div>
    </>
  );
}
