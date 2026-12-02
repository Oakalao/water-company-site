import type { ReactNode } from "react";

/** Дотоод хуудасны гарчиг, тайлбар (зүүн тэгшитгэл). */
export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line">
      <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-10 md:pt-16 md:pb-12">
        <h1 className="text-h3 font-semibold md:text-h2">{title}</h1>
        {lead ? <p className="mt-4 max-w-prose text-lead">{lead}</p> : null}
        {children}
      </div>
    </div>
  );
}
