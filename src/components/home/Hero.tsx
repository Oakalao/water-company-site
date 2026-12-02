import type { CSSProperties } from "react";
import { BottleIllustration } from "@/components/home/BottleIllustration";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

const HEADLINE = "Цэвэр ундны ус гэр, оффист тань";
const LEAD =
  "Улаанбаатар даяар 18.9 литрийн ус хүргэж, ус цэвэршүүлэгч суурилуулж, шүүлтүүр сольдог.";

// Ink болон цагаан хувилбар яг ижил мөр таслалттай байх ёстой тул нэг класс.
const headlineClasses =
  "font-display text-h3 font-semibold text-balance sm:text-h2 lg:text-h1";

/**
 * "Усны бие": усны шугам гарчгийг огтолно. Шугамаас доош primary дэвсгэр,
 * цагаан текст. Ачааллахад нэг удаа өгсөнө (prefers-reduced-motion → хөдөлгөөнгүй).
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden"
      style={{ "--waterline": "56%" } as CSSProperties}
    >
      <div className="mx-auto grid w-full max-w-6xl items-end gap-10 px-4 pt-10 pb-12 sm:pt-14 md:grid-cols-[minmax(0,1fr)_auto] md:pt-16 md:pb-16 lg:gap-16">
        <div className="min-w-0">
          <div className="relative max-w-3xl">
            <h1 id="hero-title" className={`${headlineClasses} text-ink`}>
              {HEADLINE}
            </h1>

            {/* Гарчгийн өндөртэй усны тууз (бүтэн өргөнөөр), шугамаас дээш тайрагдана */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 -right-[100vw] -left-[100vw] bg-primary [clip-path:inset(var(--waterline)_0_0_0)] motion-safe:animate-water-clip"
            >
              <p className={`${headlineClasses} absolute inset-y-0 right-[100vw] left-[100vw] text-white`}>
                {HEADLINE}
              </p>
            </div>

            {/* Гарчгаас доошхи ус */}
            <div
              aria-hidden="true"
              className="absolute top-[calc(100%-1px)] -right-[100vw] -left-[100vw] h-[200vh] bg-primary"
            />
          </div>

          {/* bg-primary: усны давхарга алдагдсан ч цагаан текст уншигдана */}
          <div className="relative z-10 mt-8 max-w-prose bg-primary text-white">
            <p className="text-lead">{LEAD}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/zakhialga?type=delivery" variant="inverse" size="lg">
                Ус захиалах
              </ButtonLink>
              <ButtonLink href="/zakhialga?type=installation" variant="inverse-outline" size="lg">
                Цэвэршүүлэгч суурилуулах
              </ButtonLink>
            </div>
            <p className="mt-6">
              Утсаар:{" "}
              <a href={`tel:${siteConfig.contact.phone}`} className="font-semibold underline underline-offset-4">
                {siteConfig.contact.phoneDisplay}
              </a>
            </p>
          </div>
        </div>

        {/* Сав баганын өндрийг сунгахгүй: доод ирмэгээр тулж дээш гарна.
            Бие нь хагас тунгалаг тул доторх ус = гадна талын ус (түвшин яг таарна). */}
        <div className="relative z-10 hidden w-44 self-stretch md:block lg:w-52">
          <BottleIllustration className="absolute right-0 bottom-0 w-full" />
        </div>
      </div>
    </section>
  );
}
