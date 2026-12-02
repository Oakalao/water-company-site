import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Session-ийг шинэчилж (token refresh), шинэ cookie-г request болон
 * response хоёуланд нь бичнэ. Баталгаажсан JWT claims-ийг буцаана.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    supabaseEnv.url,
    supabaseEnv.publishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
          // Auth cookie-тэй хариуг CDN кэшлэхгүй байх
          for (const [key, value] of Object.entries(headers ?? {})) {
            response.headers.set(key, value);
          }
        },
      },
    },
  );

  // createServerClient ба getClaims хооронд өөр код бүү оруул.
  // getClaims нь JWT гарын үсгийг шалгадаг (getSession шалгадаггүй).
  const { data } = await supabase.auth.getClaims();

  return { response, claims: data?.claims ?? null };
}

/** Redirect хийхдээ шинэчлэгдсэн cookie, cache header-ийг алдахгүй байх. */
export function redirectWithSession(source: NextResponse, url: URL) {
  const redirect = NextResponse.redirect(url);
  for (const cookie of source.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  for (const key of ["cache-control", "expires", "pragma"]) {
    const value = source.headers.get(key);
    if (value) redirect.headers.set(key, value);
  }
  return redirect;
}
