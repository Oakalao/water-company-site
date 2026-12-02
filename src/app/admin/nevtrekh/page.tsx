import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Нэвтрэх",
};

// Маягт статик хэсэгт нэг л удаа render хийгдэнэ. ?next, ?error-ийг client
// тал URL-аас уншина — Suspense-ээр солигдож бичсэн утга арилахгүй.
export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-16">
      <div className="flex flex-col gap-1">
        <p translate="no" className="text-muted">{siteConfig.name}</p>
        <h1 className="text-h4 font-semibold">Админ нэвтрэх</h1>
      </div>
      <LoginForm />
    </main>
  );
}
