import { z } from "zod";
import {
  DISTRICTS,
  ORDER_TYPES,
  PHONE_REGEX,
  TIME_SLOTS,
  type OrderType,
  type ProductCategory,
} from "@/lib/constants";
import { todayInUlaanbaatar } from "@/lib/format";

// Client болон server хоёулаа энэ схемийг ашиглана. DB-ийн create_order мөн адил дахин шалгана.

export const MAX_ORDER_DAYS_AHEAD = 60;
export const MAX_QUANTITY = 100;
export const MAX_ORDER_LINES = 20;

/** Захиалгын төрөл бүрт сонгож болох бүтээгдэхүүний ангилал (create_order-тэй ижил). */
export const ORDER_TYPE_CATEGORIES: Record<OrderType, readonly ProductCategory[]> = {
  delivery: ["water"],
  installation: ["purifier", "filter"],
  filter_change: ["filter"],
};

/** "YYYY-MM-DD" дээр хоног нэмнэ (UTC-ээр, цагийн бүсээс хамаарахгүй). */
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const itemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z
    .number({ error: "Тоо ширхэгийг тоогоор оруулна уу." })
    .int({ error: "Тоо ширхэг бүхэл тоо байна." })
    .min(1, { error: "Тоо ширхэг 1-ээс бага байж болохгүй." })
    .max(MAX_QUANTITY, { error: `Нэг бараанаас ${MAX_QUANTITY}-аас олныг захиалах бол утсаар холбогдоно уу.` }),
});

export const orderSchema = z
  .object({
    type: z.enum(ORDER_TYPES, { error: "Үйлчилгээний төрлөө сонгоно уу." }),
    customer_name: z
      .string()
      .trim()
      .min(2, { error: "Нэрээ бичнэ үү (2-оос дээш тэмдэгт)." })
      .max(100, { error: "Нэр 100 тэмдэгтээс хэтрэхгүй." }),
    phone: z.string().trim().regex(PHONE_REGEX, { error: "Утасны дугаар 8 оронтой тоо байна. Жишээ нь 99112233." }),
    district: z.enum(DISTRICTS, { error: "Дүүргээ сонгоно уу." }),
    address: z
      .string()
      .trim()
      .min(5, { error: "Хаягаа дэлгэрэнгүй бичнэ үү (хороо, байр, тоот)." })
      .max(300, { error: "Хаяг 300 тэмдэгтээс хэтрэхгүй." }),
    preferred_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Огноо сонгоно уу." })
      .refine(
        (value) => {
          const today = todayInUlaanbaatar();
          return value >= today && value <= addDays(today, MAX_ORDER_DAYS_AHEAD);
        },
        { error: `Өнөөдрөөс хойш ${MAX_ORDER_DAYS_AHEAD} хоногийн доторх огноо сонгоно уу.` },
      ),
    time_slot: z.union([z.enum(TIME_SLOTS), z.literal("")], { error: "Цагийн хуваариас сонгоно уу." }),
    note: z.string().trim().max(500, { error: "Тэмдэглэл 500 тэмдэгтээс хэтрэхгүй." }),
    items: z.array(itemSchema).max(MAX_ORDER_LINES, { error: "Хэт олон төрлийн бараа сонгосон байна." }),
  })
  .refine((order) => order.type !== "delivery" || (Array.isArray(order.items) && order.items.length > 0), {
    error: "Хүргүүлэх усаа сонгож, тоо ширхэгийг оруулна уу.",
    path: ["items"],
    // Бусад талбар алдаатай байсан ч энэ алдааг хамт харуулна.
    when: () => true,
  });

export type OrderInput = z.infer<typeof orderSchema>;
export type OrderField = "type" | "customer_name" | "phone" | "district" | "address" | "preferred_date" | "time_slot" | "note" | "items";
export type OrderFieldErrors = Partial<Record<OrderField, string>>;

/** Формын текст талбарууд (алдааны дараа буцааж бөглөхөд). */
export type OrderFormValues = Partial<Record<Exclude<OrderField, "items">, string>> & {
  /** productId → тоо ширхэг (JS-гүй үед алдааны дараа буцааж бөглөхөд). */
  quantities?: Record<number, number>;
};

export type OrderFormState = {
  /** Амжилттай. orderNo нь honeypot үед байхгүй. */
  ok?: boolean;
  orderNo?: number;
  message?: string;
  fieldErrors?: OrderFieldErrors;
  values?: OrderFormValues;
  /** Сервер хариу бүрт нэмэгдэнэ: формыг шинэ defaultValue-тай дахин mount хийнэ. */
  attempt?: number;
};

export const QTY_PREFIX = "qty_";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** FormData → схемд өгөх объект. Тоо ширхэг `qty_<productId>` талбаруудаас, 0/хоосныг алгасна. */
export function readOrderFormData(formData: FormData) {
  const items: { productId: number; quantity: number }[] = [];
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith(QTY_PREFIX) || typeof value !== "string" || value.trim() === "") continue;
    const productId = Number(key.slice(QTY_PREFIX.length));
    const quantity = Number(value);
    if (quantity === 0) continue;
    items.push({ productId, quantity });
  }

  return {
    type: text(formData, "type"),
    customer_name: text(formData, "customer_name"),
    phone: text(formData, "phone"),
    district: text(formData, "district"),
    address: text(formData, "address"),
    preferred_date: text(formData, "preferred_date"),
    time_slot: text(formData, "time_slot"),
    note: text(formData, "note"),
    items,
  };
}

/** Zod алдааг талбар тус бүрийн эхний мессеж болгоно. */
export function orderFieldErrors(error: z.ZodError): OrderFieldErrors {
  const result: OrderFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as OrderField | undefined;
    if (field && !result[field]) result[field] = issue.message;
  }
  return result;
}
