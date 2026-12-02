import Link from "next/link";
import { siteConfig } from "@/config/site";

// ink дэвсгэр дээр цагаан текст 13.15:1
export function Footer() {
  const { contact, nav, social } = siteConfig;

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <p translate="no" className="font-display text-lead font-semibold">{siteConfig.name}</p>
          <p className="max-w-prose">{siteConfig.tagline}</p>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-body font-semibold">Холбоо барих</h2>
          <ul className="flex flex-col gap-2">
            <li>
              <a href={`tel:${contact.phone}`} className="underline underline-offset-4">
                {contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className="underline underline-offset-4">
                {contact.email}
              </a>
            </li>
            <li>
              <address className="not-italic">{contact.address}</address>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-body font-semibold">Ажлын цаг</h2>
          <dl className="flex flex-col gap-2">
            {contact.workingHours.map((row) => (
              <div key={row.days}>
                <dt>{row.days}</dt>
                <dd className="font-medium">{row.hours}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-body font-semibold">Цэс</h2>
          <ul className="flex flex-col gap-2">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="underline underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={siteConfig.orderCta.href} className="underline underline-offset-4">
                Захиалга өгөх
              </Link>
            </li>
          </ul>
          <ul className="mt-2 flex flex-wrap gap-4">
            {social.map((item) => (
              <li key={item.label}>
                <a href={item.href} className="underline underline-offset-4" rel="noopener noreferrer">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20">
        <p className="mx-auto w-full max-w-6xl px-4 py-5">© <span translate="no">{siteConfig.name}</span></p>
      </div>
    </footer>
  );
}
