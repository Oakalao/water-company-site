"use client";

import Image from "next/image";
import { useActionState, useEffect, useState, type FormEvent } from "react";
import { saveProduct } from "@/app/admin/(protected)/actions";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Field, FieldFrame, TextareaField, describedBy } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS } from "@/lib/constants";
import type { AdminProduct } from "@/lib/data/admin";
import {
  productFieldErrors,
  productSchema,
  readProductFormData,
  type ProductFieldErrors,
  type ProductFormState,
} from "@/lib/validation/product";

export function ProductForm({ product }: { product: AdminProduct | null }) {
  const [state, formAction, pending] = useActionState(
    saveProduct.bind(null, product?.id ?? null),
    {} satisfies ProductFormState,
  );
  const [clientErrors, setClientErrors] = useState<ProductFieldErrors | null>(null);
  const [dirty, setDirty] = useState(false);

  // Хадгалаагүй өөрчлөлттэй хуудсыг хаах/шинэчлэхэд анхааруулна.
  useEffect(() => {
    if (!dirty || pending) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, pending]);

  const errors = clientErrors ?? state.fieldErrors ?? {};
  const v = state.values;
  const hasErrors = Object.keys(errors).length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = productSchema.safeParse(readProductFormData(new FormData(event.currentTarget)));
    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(productFieldErrors(parsed.error));
      requestAnimationFrame(() => document.getElementById("product-errors")?.focus());
      return;
    }
    setClientErrors(null);
  }

  return (
    <form
      key={state.attempt ?? 0}
      action={formAction}
      onSubmit={handleSubmit}
      onChange={() => setDirty(true)}
      autoComplete="off"
      noValidate
      encType="multipart/form-data"
      className="flex max-w-3xl flex-col gap-6"
    >
      {state.message || hasErrors ? (
        <div id="product-errors" role="alert" tabIndex={-1} className="rounded-card border-2 border-danger bg-white p-5">
          <p className="font-semibold text-danger">
            {state.message && !clientErrors ? state.message : "Формд алдаа байна. Тэмдэглэсэн талбаруудыг засна уу."}
          </p>
        </div>
      ) : null}

      <div className="grid items-start gap-5 md:grid-cols-2">
        <Field name="name" label="Нэр" required maxLength={120} defaultValue={v?.name ?? product?.name} error={errors.name} />
        <Field
          name="slug"
          label="Slug (URL нэр)"
          required
          maxLength={80}
          hint="Латин жижиг үсэг, тоо, зураас. Жишээ нь us-18-9l"
          defaultValue={v?.slug ?? product?.slug}
          error={errors.slug}
          autoCapitalize="none"
          spellCheck={false}
        />
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2">
        <Select
          name="category"
          label="Ангилал"
          required
          placeholder="Ангилал сонгоно уу"
          options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: PRODUCT_CATEGORY_LABELS[c] }))}
          defaultValue={v?.category ?? product?.category ?? ""}
          error={errors.category}
        />
        <Field
          name="price_mnt"
          label="Үнэ (₮)"
          type="number"
          inputMode="numeric"
          required
          min={0}
          step={1}
          defaultValue={v?.price_mnt ?? product?.priceMnt}
          error={errors.price_mnt}
        />
      </div>

      <TextareaField
        name="description"
        label="Тайлбар"
        rows={3}
        maxLength={2000}
        defaultValue={v?.description ?? product?.description ?? ""}
        error={errors.description}
      />

      <div className="grid items-start gap-5 md:grid-cols-2">
        <Field
          name="volume_liters"
          label="Эзлэхүүн (литр)"
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          hint="Савтай усанд. Жишээ нь 18.9"
          defaultValue={v?.volume_liters ?? product?.volumeLiters ?? ""}
          error={errors.volume_liters}
        />
        <Field
          name="sort_order"
          label="Дараалал"
          type="number"
          inputMode="numeric"
          step={1}
          hint="Бага тоо эхэнд харагдана"
          defaultValue={v?.sort_order ?? product?.sortOrder ?? 0}
          error={errors.sort_order}
        />
      </div>

      <ImagePicker error={errors.image} />

      {product?.imageUrl ? (
        <div className="flex flex-wrap items-center gap-4">
          <Image
            src={product.imageUrl}
            alt={`${product.name}: одоогийн зураг`}
            width={96}
            height={72}
            className="h-18 w-24 rounded-input border border-line object-cover"
          />
          <label className="flex min-h-11 items-center gap-2">
            <input type="checkbox" name="remove_image" className="size-5 accent-primary" />
            Зургийг устгах
          </label>
        </div>
      ) : null}

      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          name="is_active"
          defaultChecked={v?.is_active ?? product?.isActive ?? true}
          className="size-5 accent-primary"
        />
        <span>
          <span className="block font-medium">Идэвхтэй</span>
          <span className="block text-muted">Идэвхгүй бол сайтад харагдахгүй, захиалж болохгүй.</span>
        </span>
      </label>

      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Хадгалж байна…" : product ? "Өөрчлөлтийг хадгалах" : "Бүтээгдэхүүн нэмэх"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Хөтчийн "Choose File" (англи) товчны оронд монгол товч. Жинхэнэ file input нь sr-only
 * хэвээр (гар, дэлгэц уншигчид ажиллана), label нь товч мэт харагдана.
 * Формын key солигдоход (сервер хариу) хамт дахин mount хийгдэж нэр нь цэвэрлэгдэнэ.
 */
function ImagePicker({ error }: { error?: string }) {
  const [fileName, setFileName] = useState("");
  const hint = "JPG, PNG, WebP, 2MB хүртэл. Сонгохгүй бол одоогийнх хэвээр.";

  return (
    <FieldFrame id="image" label="Зураг" hint={hint} error={error}>
      <div className="flex flex-wrap items-center gap-3">
        <input
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-invalid={error ? true : undefined}
          aria-describedby={[describedBy("image", hint, error), "image-file-name"].filter(Boolean).join(" ")}
          onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
          className="peer sr-only"
        />
        <label
          htmlFor="image"
          aria-hidden="true"
          className={buttonClasses({
            variant: "secondary",
            className:
              "cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
          })}
        >
          Зураг сонгох
        </label>
        <span id="image-file-name" className="min-w-0 break-all text-muted">
          {fileName || "Файл сонгоогүй"}
        </span>
      </div>
    </FieldFrame>
  );
}
