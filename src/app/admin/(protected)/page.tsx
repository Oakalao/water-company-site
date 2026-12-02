import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Хяналтын самбар",
};

// Тойм (шинэ захиалга, уншаагүй зурвасын тоо) 9-р алхамд нэмэгдэнэ.
export default function AdminHomePage() {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold">Хяналтын самбар</h1>
      <p className="text-slate-700">
        Захиалга, зурвас, бүтээгдэхүүний удирдлага удахгүй энд нэмэгдэнэ.
      </p>
    </section>
  );
}
