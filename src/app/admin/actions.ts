"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LOGIN_PATH, safeNext } from "@/lib/safe-next";
import {
  loginFieldErrors,
  loginSchema,
  type LoginState,
} from "@/lib/validation/auth";

export async function signIn(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  // Server талд дахин шалгана (client шалгалтад итгэхгүй)
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const rawEmail = typeof formData.get("email") === "string" ? String(formData.get("email")) : "";

  if (!parsed.success) {
    return { fieldErrors: loginFieldErrors(parsed.error), email: rawEmail };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return { message: signInErrorMessage(error?.code, error?.status), email: parsed.data.email };
  }

  // Нэвтэрсэн ч админ биш бол session-ийг шууд хаана
  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!adminRow) {
    await supabase.auth.signOut();
    return {
      message: "Энэ хаягт админы эрх байхгүй байна.",
      email: parsed.data.email,
    };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}

function signInErrorMessage(code: string | undefined, status: number | undefined): string {
  if (code === "invalid_credentials") {
    return "Имэйл эсвэл нууц үг буруу байна.";
  }
  if (code === "email_not_confirmed") {
    return "Имэйл баталгаажаагүй байна. Supabase дээр хэрэглэгчийг баталгаажуулна уу.";
  }
  if (status === 429 || code === "over_request_rate_limit") {
    return "Хэт олон удаа оролдлоо. Хэдэн минут хүлээгээд дахин оролдоно уу.";
  }
  return "Нэвтрэх үед алдаа гарлаа. Дахин оролдоно уу.";
}
