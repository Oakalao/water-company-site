import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Админ", template: "%s | Админ" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex flex-1 flex-col bg-slate-50">{children}</div>;
}
