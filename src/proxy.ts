import type { NextRequest } from "next/server";
import { LOGIN_PATH } from "@/lib/safe-next";
import { redirectWithSession, updateSession } from "@/lib/supabase/proxy";

// Хамгаалалтын 1-р давхар: нэвтрээгүй бол /admin руу оруулахгүй.
// Админ эрхийг (admins хүснэгт) 2-р давхар — server талд requireAdmin() шалгана.

export async function proxy(request: NextRequest) {
  const { response, claims } = await updateSession(request);
  const { pathname, search } = request.nextUrl;

  const isLoginPage = pathname === LOGIN_PATH;

  if (!claims && !isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = LOGIN_PATH;
    url.search = "";
    url.searchParams.set("next", pathname + search);
    return redirectWithSession(response, url);
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
