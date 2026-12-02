import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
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
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/admin"
            className="font-display font-semibold"
          >
            <span translate="no">{siteConfig.name}</span>
            <span className="ml-2 font-normal text-muted">Админ</span>
          </Link>
          <div className="flex items-center gap-3">
            {admin.email ? <span className="hidden text-muted sm:inline">{admin.email}</span> : null}
            <form action={signOut}>
              <button
                type="submit"
                className="min-h-11 rounded-button border-2 border-ink px-3 font-medium hover:bg-bg"
              >
                Гарах
              </button>
            </form>
          </div>
        </div>
      </header>
      <AdminNav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </>
  );
}

function AdminLoading() {
  return (
    <p role="status" className="mx-auto w-full max-w-6xl px-4 py-8 text-muted">
      Ачаалж байна…
    </p>
  );
}
