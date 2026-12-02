import type { Metadata } from "next";
import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = {
  title: "Шинэ бүтээгдэхүүн",
};

export default function NewProductPage() {
  return (
    <div className="flex flex-col gap-8">
      <p>
        <Link href="/admin/buteegdekhuun" className="font-medium text-primary underline underline-offset-4">
          Бүтээгдэхүүний жагсаалт руу буцах
        </Link>
      </p>
      <h1 className="text-h3 font-semibold">Шинэ бүтээгдэхүүн</h1>
      <ProductForm product={null} />
    </div>
  );
}
