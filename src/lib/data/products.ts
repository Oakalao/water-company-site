import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/constants";
import { supabaseEnv } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";

export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  category: ProductCategory;
  volumeLiters: number | null;
  priceMnt: number;
  imageUrl: string | null;
};

export const PRODUCTS_TAG = "products";

/** Идэвхтэй бүтээгдэхүүн (ангилал → sort_order). Кэштэй; админ засахад updateTag(PRODUCTS_TAG). */
export async function getActiveProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("hours");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, description, category, volume_liters, price_mnt, image_path")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Бүтээгдэхүүн ачаалж чадсангүй: ${error.message}`);
  }

  return data
    .map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      category: row.category as ProductCategory,
      volumeLiters: row.volume_liters,
      priceMnt: row.price_mnt,
      imageUrl: row.image_path ? productImageUrl(row.image_path) : null,
    }))
    // Array.sort тогтвортой: ангилал дотроо DB-ийн sort_order дараалал хадгалагдана.
    .sort((a, b) => PRODUCT_CATEGORIES.indexOf(a.category) - PRODUCT_CATEGORIES.indexOf(b.category));
}

export function productImageUrl(path: string) {
  return `${supabaseEnv.url}/storage/v1/object/public/product-images/${encodeURI(path)}`;
}
