import { z } from "zod";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

// Админы бүтээгдэхүүний форм. Client + server хоёулаа ашиглана; DB check constraint-тэй таарна.

export const PRODUCT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const PRODUCT_IMAGE_MAX_BYTES = 2 * 1024 * 1024;

const optionalNumber = (schema: z.ZodNumber) =>
  z.preprocess((value) => (value === "" || value === null || value === undefined ? null : Number(value)), schema.nullable());

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Нэр 2-оос дээш тэмдэгт байна." })
    .max(120, { error: "Нэр 120 тэмдэгтээс хэтрэхгүй." }),
  slug: z
    .string()
    .trim()
    .max(80, { error: "Slug 80 тэмдэгтээс хэтрэхгүй." })
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
      error: "Зөвхөн латин жижиг үсэг, тоо, зураас (-). Жишээ нь us-18-9l.",
    }),
  category: z.enum(PRODUCT_CATEGORIES, { error: "Ангилал сонгоно уу." }),
  description: z.string().trim().max(2000, { error: "Тайлбар 2000 тэмдэгтээс хэтрэхгүй." }),
  volume_liters: optionalNumber(
    z
      .number({ error: "Эзлэхүүнийг тоогоор оруулна уу." })
      .positive({ error: "Эзлэхүүн 0-ээс их байна." })
      .max(9999, { error: "Эзлэхүүн хэт их байна." }),
  ),
  price_mnt: z.preprocess(
    (value) => (value === "" ? undefined : Number(value)),
    z
      .number({ error: "Үнийг тоогоор оруулна уу." })
      .int({ error: "Үнэ бүхэл тоо байна." })
      .min(0, { error: "Үнэ сөрөг байж болохгүй." })
      .max(100_000_000, { error: "Үнэ хэт их байна." }),
  ),
  sort_order: z.preprocess(
    (value) => (value === "" ? 0 : Number(value)),
    z
      .number({ error: "Дарааллыг тоогоор оруулна уу." })
      .int({ error: "Дараалал бүхэл тоо байна." })
      .min(-1000)
      .max(1000, { error: "Дараалал -1000..1000 хооронд." }),
  ),
  is_active: z.boolean(),
  remove_image: z.boolean(),
  image: z
    .file()
    .max(PRODUCT_IMAGE_MAX_BYTES, { error: "Зураг 2MB-аас бага байна." })
    .mime([...PRODUCT_IMAGE_TYPES], { error: "Зөвхөн JPG, PNG, WebP зураг." })
    .nullable(),
});

export type ProductInput = z.infer<typeof productSchema>;
export type ProductField = keyof ProductInput;
export type ProductFieldErrors = Partial<Record<ProductField, string>>;

export type ProductFormState = {
  message?: string;
  fieldErrors?: ProductFieldErrors;
  values?: Partial<Record<"name" | "slug" | "category" | "description" | "volume_liters" | "price_mnt" | "sort_order", string>> & {
    is_active?: boolean;
  };
  attempt?: number;
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function readProductFormData(formData: FormData) {
  const image = formData.get("image");
  return {
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    category: text(formData, "category"),
    description: text(formData, "description"),
    volume_liters: text(formData, "volume_liters").trim(),
    price_mnt: text(formData, "price_mnt").trim(),
    sort_order: text(formData, "sort_order").trim(),
    is_active: formData.get("is_active") === "on",
    remove_image: formData.get("remove_image") === "on",
    // Файл сонгоогүй үед хөтөч хоосон File (size 0) илгээнэ.
    image: image instanceof File && image.size > 0 ? image : null,
  };
}

export function productFieldErrors(error: z.ZodError): ProductFieldErrors {
  const result: ProductFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as ProductField | undefined;
    if (field && !result[field]) result[field] = issue.message;
  }
  return result;
}
