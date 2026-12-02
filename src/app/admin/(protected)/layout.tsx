import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/auth";

// Хамгаалалтын 2-р давхар (server тал). Session унших тул Suspense дотор.
// АНХААР: layout ба page зэрэг render хийгддэг тул админы өгөгдөл уншдаг
// функц бүр мөн requireAdmin()-ийг өөрөө дуудна (зөвхөн layout-д найдахгүй).

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/admin"
            className="font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            {siteConfig.name}
            <span className="ml-2 font-normal text-slate-600">Админ</span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            {admin.email ? <span className="text-slate-600">{admin.email}</span> : null}
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                Гарах
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</div>
    </>
  );
}

function AdminLoading() {
  return (
    <p role="status" className="mx-auto w-full max-w-6xl px-4 py-8 text-slate-600">
      Ачаалж байна…
    </p>
  );
}
