"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/constants";
import { PRODUCTS_TAG } from "@/lib/data/products";
import { createClient } from "@/lib/supabase/server";
import {
  productFieldErrors,
  productSchema,
  readProductFormData,
  type ProductFormState,
} from "@/lib/validation/product";

// Админы Server Action бүр requireAdmin()-аар эхэлнэ (proxy, layout-д найдахгүй) + RLS.

const BUCKET = "product-images";
const uuidSchema = z.uuid();
const idSchema = z.coerce.number().int().positive();

export async function updateOrderStatus(orderId: string, formData: FormData) {
  await requireAdmin();
  const id = uuidSchema.safeParse(orderId);
  const status = z.enum(ORDER_STATUSES).safeParse(formData.get("status"));
  if (!id.success) redirect("/admin/zakhialga");
  const back = `/admin/zakhialga/${id.data}`;
  if (!status.success) redirect(`${back}?aldaa=tolov`);

  const supabase = await createClient();
  const { error } = await supabase.from("orders").update({ status: status.data }).eq("id", id.data);
  if (error) {
    console.error("orders update алдаа:", error.code, error.message);
    redirect(`${back}?aldaa=hadgalah`);
  }
  redirect(`${back}?hadgalsan=1`);
}

export async function setMessageRead(messageId: number, isRead: boolean, formData: FormData) {
  await requireAdmin();
  const id = idSchema.safeParse(messageId);
  const back = safeMessagesBack(formData.get("back"));
  if (!id.success) redirect(back);

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").update({ is_read: isRead }).eq("id", id.data);
  if (error) console.error("contact_messages update алдаа:", error.code, error.message);
  redirect(back);
}

/** Зурвасын жагсаалт руу буцах (зөвхөн /admin/zurvas, open redirect-гүй). */
function safeMessagesBack(value: FormDataEntryValue | null): string {
  if (typeof value === "string" && /^\/admin\/zurvas(\?[a-z0-9=&_-]*)?$/i.test(value)) return value;
  return "/admin/zurvas";
}

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function saveProduct(
  productId: number | null,
  prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const attempt = (prev.attempt ?? 0) + 1;
  const raw = readProductFormData(formData);
  const values = {
    name: raw.name,
    slug: raw.slug,
    category: raw.category,
    description: raw.description,
    volume_liters: raw.volume_liters,
    price_mnt: raw.price_mnt,
    sort_order: raw.sort_order,
    is_active: raw.is_active,
  };

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: productFieldErrors(parsed.error), values, attempt };
  }
  if (productId !== null && !idSchema.safeParse(productId).success) {
    return { message: "Бүтээгдэхүүн олдсонгүй.", values, attempt };
  }

  const input = parsed.data;
  const supabase = await createClient();

  // Хуучин зургийн зам (солих/устгахад)
  let oldImagePath: string | null = null;
  if (productId !== null) {
    const { data: existing, error } = await supabase
      .from("products")
      .select("image_path")
      .eq("id", productId)
      .maybeSingle();
    if (error || !existing) return { message: "Бүтээгдэхүүн олдсонгүй.", values, attempt };
    oldImagePath = existing.image_path;
  }

  // Шинэ зураг upload (админы session + storage RLS)
  let newImagePath: string | null = null;
  if (input.image) {
    newImagePath = `${input.slug}-${crypto.randomUUID().slice(0, 8)}.${EXTENSIONS[input.image.type]}`;
    const { error } = await supabase.storage.from(BUCKET).upload(newImagePath, input.image, {
      contentType: input.image.type,
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) {
      console.error("storage upload алдаа:", error.message);
      return { fieldErrors: { image: "Зургийг байршуулж чадсангүй. Дахин оролдоно уу." }, values, attempt };
    }
  }

  const imagePath = newImagePath ?? (input.remove_image ? null : oldImagePath);
  const row = {
    name: input.name,
    slug: input.slug,
    category: input.category,
    description: input.description === "" ? null : input.description,
    volume_liters: input.volume_liters,
    price_mnt: input.price_mnt,
    sort_order: input.sort_order,
    is_active: input.is_active,
    image_path: imagePath,
  };

  const { error } =
    productId === null
      ? await supabase.from("products").insert(row)
      : await supabase.from("products").update(row).eq("id", productId);

  if (error) {
    // DB бүтэлгүйтвэл шинээр upload хийсэн зургийг цэвэрлэнэ
    if (newImagePath) await supabase.storage.from(BUCKET).remove([newImagePath]);
    if (error.code === "23505") {
      return { fieldErrors: { slug: "Энэ slug өөр бүтээгдэхүүнд ашиглагдсан байна." }, values, attempt };
    }
    console.error("products save алдаа:", error.code, error.message);
    return { message: "Хадгалж чадсангүй. Дахин оролдоно уу.", values, attempt };
  }

  // Солигдсон/хасагдсан хуучин зургийг устгана
  if (oldImagePath && oldImagePath !== imagePath) {
    await supabase.storage.from(BUCKET).remove([oldImagePath]);
  }

  updateTag(PRODUCTS_TAG);
  redirect("/admin/buteegdekhuun?hadgalsan=1");
}

export async function deleteProduct(productId: number) {
  await requireAdmin();
  const id = idSchema.safeParse(productId);
  if (!id.success) redirect("/admin/buteegdekhuun");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id.data)
    .select("image_path")
    .maybeSingle();

  if (error) {
    // 23503: order_items-д ашиглагдсан (on delete restrict)
    const reason = error.code === "23503" ? "zakhialgad" : "aldaa";
    if (error.code !== "23503") console.error("products delete алдаа:", error.code, error.message);
    redirect(`/admin/buteegdekhuun/${id.data}?ustgaagui=${reason}`);
  }
  if (data?.image_path) await supabase.storage.from(BUCKET).remove([data.image_path]);

  updateTag(PRODUCTS_TAG);
  redirect("/admin/buteegdekhuun?ustgasan=1");
}
