import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { supabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Server Components, Server Actions, Route Handlers-д зориулсан клиент.
 * Request бүрт ШИНЭ клиент үүсгэнэ (cookie нь request-ээс хамаарна).
 * Publishable key + хэрэглэгчийн session → RLS үйлчилнэ.
 */
export async function createClient() {
  // Supabase auth клиент session ачаалахдаа Date.now() дууддаг тул
  // prerender-ээс гаргаж зөвхөн request-ийн үед ажиллуулна.
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseEnv.url, supabaseEnv.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component-оос cookie бичиж болохгүй. Session-ийг proxy.ts
          // шинэчилдэг тул энд алгасахад асуудалгүй.
        }
      },
    },
  });
}
