import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Холбоо барих",
  description: "Утас, имэйл, хаяг, ажлын цаг. Зурвас үлдээх форм.",
  path: "/kholboo-barikh",
});

export default function ContactPage() {
  const { contact } = siteConfig;
  const linkClass = "font-medium text-primary underline underline-offset-4";

  return (
    <>
      <PageHeader title="Холбоо барих" lead="Асуулт, санал хүсэлтээ үлдээгээрэй. Захиалгыг утсаар ч өгч болно." />
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16">
        <section aria-labelledby="contact-form-title" className="max-w-2xl">
          <h2 id="contact-form-title" className="text-h4 font-semibold">
            Зурвас үлдээх
          </h2>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>

        <section aria-labelledby="contact-info-title">
          <h2 id="contact-info-title" className="text-h4 font-semibold">
            Мэдээлэл
          </h2>
          <dl className="mt-6 flex flex-col gap-5 border-t-2 border-ink pt-6">
            <div>
              <dt className="text-muted">Утас</dt>
              <dd className="text-lead">
                <a href={`tel:${contact.phone}`} className={linkClass}>
                  {contact.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted">Имэйл</dt>
              <dd>
                <a href={`mailto:${contact.email}`} className={linkClass}>
                  {contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted">Хаяг</dt>
              <dd>{contact.address}</dd>
            </div>
            <div>
              <dt className="text-muted">Ажлын цаг</dt>
              {contact.workingHours.map((row) => (
                <dd key={row.days}>
                  {row.days}: <span className="font-medium">{row.hours}</span>
                </dd>
              ))}
            </div>
            {siteConfig.social.length > 0 ? (
              <div>
                <dt className="text-muted">Сошиал</dt>
                <dd className="flex flex-wrap gap-x-4">
                  {siteConfig.social.map((item) => (
                    <a key={item.href} href={item.href} className={linkClass} rel="noopener noreferrer" target="_blank">
                      {item.label}
                    </a>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </section>
      </div>

      <section aria-labelledby="map-title" className="mx-auto w-full max-w-6xl px-4 pb-16 md:pb-24">
        <h2 id="map-title" className="text-h4 font-semibold">
          Газрын зураг
        </h2>
        <div className="mt-6 overflow-hidden rounded-card border border-line bg-white">
          <iframe
            src={contact.mapEmbedUrl}
            title={`${siteConfig.name}: газрын зураг, ${contact.address}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block aspect-[4/3] w-full md:aspect-[21/9]"
          />
        </div>
      </section>
    </>
  );
}
