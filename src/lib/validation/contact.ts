import { z } from "zod";
import { PHONE_REGEX } from "@/lib/constants";

// Client болон server хоёулаа ашиглана. DB-ийн check constraint-тэй таарна.

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Нэрээ бичнэ үү (2-оос дээш тэмдэгт)." })
    .max(100, { error: "Нэр 100 тэмдэгтээс хэтрэхгүй." }),
  phone: z.string().trim().regex(PHONE_REGEX, { error: "Утасны дугаар 8 оронтой тоо байна. Жишээ нь 99112233." }),
  email: z.union([
    z.literal(""),
    z
      .email({ error: "Имэйл хаяг буруу байна. Жишээ нь name@example.mn." })
      .max(200, { error: "Имэйл 200 тэмдэгтээс хэтрэхгүй." }),
  ]),
  message: z
    .string()
    .trim()
    .min(5, { error: "Зурвасаа бичнэ үү (5-аас дээш тэмдэгт)." })
    .max(2000, { error: "Зурвас 2000 тэмдэгтээс хэтрэхгүй." }),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export type ContactFormState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: ContactFieldErrors;
  values?: Partial<Record<ContactField, string>>;
  attempt?: number;
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function readContactFormData(formData: FormData) {
  return {
    name: text(formData, "name"),
    phone: text(formData, "phone"),
    email: text(formData, "email").trim(),
    message: text(formData, "message"),
  };
}

export function contactFieldErrors(error: z.ZodError): ContactFieldErrors {
  const result: ContactFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as ContactField | undefined;
    if (field && !result[field]) result[field] = issue.message;
  }
  return result;
}
