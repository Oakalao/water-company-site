"use server";

import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/public";
import {
  contactFieldErrors,
  contactSchema,
  readContactFormData,
  type ContactFormState,
} from "@/lib/validation/contact";

const RATE_LIMITED = "Хэт олон зурвас илгээлээ. 10 минутын дараа дахин оролдох эсвэл утсаар холбогдоно уу.";
const GENERIC = "Зурвасыг илгээж чадсангүй. Дахин оролдох эсвэл утсаар холбогдоно уу.";

export async function sendContactMessage(prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const attempt = (prev.attempt ?? 0) + 1;
  const raw = readContactFormData(formData);

  // Honeypot: бот бол амжилттай мэт хариулж, юу ч хадгалахгүй.
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return { ok: true, attempt };
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: contactFieldErrors(parsed.error), values: raw, attempt };
  }

  if (!checkRateLimit(`contact:${await clientIp()}`, 5, 10 * 60 * 1000)) {
    return { message: RATE_LIMITED, values: raw, attempt };
  }

  const { name, phone, email, message } = parsed.data;
  const supabase = createPublicClient();
  // anon зөвхөн INSERT эрхтэй (SELECT байхгүй) тул .select() хийхгүй.
  const { error } = await supabase
    .from("contact_messages")
    .insert({ name, phone, email: email === "" ? null : email, message });

  if (error) {
    if (error.message === "rate_limited") return { message: RATE_LIMITED, values: raw, attempt };
    console.error("contact_messages insert алдаа:", error.code, error.message);
    return { message: GENERIC, values: raw, attempt };
  }

  return { ok: true, attempt };
}
