import { z } from "zod";

// Client болон server хоёуланд ижил схем ашиглана.
export const loginSchema = z.object({
  email: z
    .string({ error: "Имэйлээ оруулна уу." })
    .trim()
    .min(1, { error: "Имэйлээ оруулна уу." })
    .max(200, { error: "Имэйл хэт урт байна." })
    .pipe(z.email({ error: "Имэйлийн хэлбэр буруу байна. Жишээ нь: ner@domain.mn" })),
  password: z
    .string({ error: "Нууц үгээ оруулна уу." })
    .min(1, { error: "Нууц үгээ оруулна уу." })
    .max(200, { error: "Нууц үг хэт урт байна." }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type LoginField = keyof LoginInput;

export type LoginState = {
  message?: string;
  fieldErrors?: Partial<Record<LoginField, string>>;
  email?: string;
};

/** Zod алдааг талбар бүрт эхний мессеж болгож хувиргана. */
export function loginFieldErrors(error: z.ZodError<LoginInput>) {
  const flat = z.flattenError(error).fieldErrors;
  const result: Partial<Record<LoginField, string>> = {};
  for (const key of Object.keys(flat) as LoginField[]) {
    const first = flat[key]?.[0];
    if (first) result[key] = first;
  }
  return result;
}
