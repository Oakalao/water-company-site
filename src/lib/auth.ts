import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LOGIN_PATH } from "@/lib/safe-next";

export type AdminUser = {
  id: string;
  email: string | null;
};

/**
 * Одоогийн хэрэглэгч админ бол түүнийг, үгүй бол null.
 * - getClaims(): JWT гарын үсгийг шалгана (getSession-д итгэхгүй).
 * - admins хүснэгтийг RLS-ээр (өөрийн мөр) шалгана — user_metadata ашиглахгүй.
 * React cache() → нэг request дотор нэг л удаа ажиллана.
 */
export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (!claims?.sub || claims.is_anonymous === true) {
    return null;
  }

  const { data: row, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", claims.sub)
    .maybeSingle();

  if (error || !row) {
    return null;
  }

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
  };
});

/**
 * Хамгаалалтын 2-р давхар. Админ хуудас, админы Server Action,
 * админы өгөгдөл унших функц БҮР үүнийг дуудна.
 */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) {
    redirect(`${LOGIN_PATH}?error=forbidden`);
  }
  return admin;
}
