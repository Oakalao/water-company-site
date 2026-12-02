import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/admin/(protected)/actions";
import { ProductForm } from "@/components/admin/ProductForm";
import { Button } from "@/components/ui/Button";
import { getProduct } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Бүтээгдэхүүн засах",
};

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/buteegdekhuun/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();
  const product = await getProduct(productId);
  if (!product) notFound();

  const deleteError =
    query.ustgaagui === "zakhialgad"
      ? "Энэ бүтээгдэхүүн захиалгад орсон тул устгах боломжгүй. Оронд нь идэвхгүй болгоно уу."
      : query.ustgaagui
        ? "Устгаж чадсангүй. Дахин оролдоно уу."
        : null;

  return (
    <div className="flex flex-col gap-8">
      <p>
        <Link href="/admin/buteegdekhuun" className="font-medium text-primary underline underline-offset-4">
          Бүтээгдэхүүний жагсаалт руу буцах
        </Link>
      </p>
      <h1 className="text-h3 font-semibold">{product.name}</h1>

      {deleteError ? (
        <p role="alert" className="max-w-3xl rounded-card border-2 border-danger bg-white p-4 font-semibold text-danger">
          {deleteError}
        </p>
      ) : null}

      <ProductForm product={product} />

      <section aria-labelledby="delete-title" className="max-w-3xl border-t border-line pt-8">
        <h2 id="delete-title" className="text-h4 font-semibold">
          Устгах
        </h2>
        <details className="mt-4 rounded-card border border-line bg-white p-4">
          <summary className="cursor-pointer font-medium">Энэ бүтээгдэхүүнийг бүр мөсөн устгах</summary>
          <p className="mt-3 max-w-prose">
            Устгасныг буцаах боломжгүй. Захиалгад орсон бүтээгдэхүүнийг устгаж болохгүй, идэвхгүй болгоно уу.
          </p>
          <form action={deleteProduct.bind(null, product.id)} className="mt-4">
            <Button type="submit" variant="danger">
              Тийм, устгах
            </Button>
          </form>
        </details>
      </section>
    </div>
  );
}
