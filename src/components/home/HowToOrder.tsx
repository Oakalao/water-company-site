import { ButtonLink } from "@/components/ui/Button";
import { orderSteps } from "@/content/home";
import { siteConfig } from "@/config/site";

/** Жинхэнэ дараалал — сайтад 1–2–3 дугаарыг зөвхөн энд хэрэглэнэ. */
export function HowToOrder() {
  return (
    <section aria-labelledby="how-title" className="bg-primary-tint">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
        <h2 id="how-title" className="text-h3 font-semibold md:text-h2">
          Хэрхэн захиалах
        </h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {orderSteps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3 border-t-2 border-ink pt-6">
              <span aria-hidden="true" className="font-display text-h2 font-semibold">
                {index + 1}
              </span>
              <h3 className="font-sans text-lead font-semibold">{step.title}</h3>
              <p className="max-w-prose">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href={siteConfig.orderCta.href} size="lg">
            Захиалга өгөх
          </ButtonLink>
          <p>
            Эсвэл залгана уу:{" "}
            <a href={`tel:${siteConfig.contact.phone}`} className="font-semibold underline underline-offset-4">
              {siteConfig.contact.phoneDisplay}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
