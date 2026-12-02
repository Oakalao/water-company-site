import { benefits } from "@/content/home";

export function Benefits() {
  return (
    <section aria-labelledby="benefits-title" className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
      <h2 id="benefits-title" className="text-h3 font-semibold md:text-h2">
        Яагаад манайхыг сонгох вэ
      </h2>
      <dl className="mt-8 grid gap-x-12 sm:grid-cols-2">
        {benefits.map((item) => (
          <div key={item.title} className="border-t border-line py-6">
            <dt className="text-lead font-semibold">{item.title}</dt>
            <dd className="mt-2 max-w-prose text-muted">{item.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
