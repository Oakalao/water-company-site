import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Session-гүй (anon) клиент — зөвхөн олон нийтэд нээлттэй өгөгдөлд
 * ('use cache' дотор cookie уншиж болохгүй тул). RLS: идэвхтэй бүтээгдэхүүн л.
 */
export function createPublicClient() {
  return createSupabaseClient<Database>(supabaseEnv.url, supabaseEnv.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
