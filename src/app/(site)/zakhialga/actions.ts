"use server";

import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/public";
import {
  orderFieldErrors,
  orderSchema,
  readOrderFormData,
  type OrderField,
  type OrderFormState,
} from "@/lib/validation/order";

const RATE_LIMITED = "Хэт олон удаа илгээлээ. 10 минутын дараа дахин оролдох эсвэл утсаар захиална уу.";
const GENERIC = "Захиалгыг илгээж чадсангүй. Дахин оролдох эсвэл утсаар захиална уу.";

/** create_order-ийн алдааны кодыг талбар + монгол мессеж болгоно. */
const RPC_ERRORS: Record<string, { field?: OrderField; message: string }> = {
  invalid_type: { field: "type", message: "Үйлчилгээний төрлөө сонгоно уу." },
  invalid_name: { field: "customer_name", message: "Нэрээ зөв бичнэ үү." },
  invalid_phone: { field: "phone", message: "Утасны дугаар 8 оронтой тоо байна." },
  invalid_district: { field: "district", message: "Дүүргээ сонгоно уу." },
  invalid_address: { field: "address", message: "Хаягаа дэлгэрэнгүй бичнэ үү." },
  invalid_date: { field: "preferred_date", message: "Өнөөдрөөс хойш 60 хоногийн доторх огноо сонгоно уу." },
  invalid_time_slot: { field: "time_slot", message: "Цагийн хуваариас сонгоно уу." },
  invalid_note: { field: "note", message: "Тэмдэглэл 500 тэмдэгтээс хэтрэхгүй." },
  items_required: { field: "items", message: "Хүргүүлэх усаа сонгож, тоо ширхэгийг оруулна уу." },
  invalid_items: { field: "items", message: "Сонгосон бараагаа шалгана уу." },
  invalid_quantity: { field: "items", message: "Тоо ширхэг 1-ээс 100-ийн хооронд байна." },
  duplicate_product: { field: "items", message: "Нэг бараа давхар сонгогдсон байна." },
  product_not_allowed: { field: "items", message: "Энэ үйлчилгээнд тохирохгүй бараа сонгогдсон байна." },
  product_unavailable: {
    field: "items",
    message: "Сонгосон бараа одоо худалдаанд алга. Хуудсыг дахин ачаалаад сонгоно уу.",
  },
  rate_limited: { message: RATE_LIMITED },
};

export async function createOrder(prev: OrderFormState, formData: FormData): Promise<OrderFormState> {
  const attempt = (prev.attempt ?? 0) + 1;
  const raw = readOrderFormData(formData);
  const values = {
    type: raw.type,
    quantities: Object.fromEntries(
      raw.items
        .filter((item) => Number.isInteger(item.productId) && Number.isInteger(item.quantity))
        .map((item) => [item.productId, item.quantity]),
    ),
    customer_name: raw.customer_name,
    phone: raw.phone,
    district: raw.district,
    address: raw.address,
    preferred_date: raw.preferred_date,
    time_slot: raw.time_slot,
    note: raw.note,
  };

  // Honeypot: хүн харахгүй талбар бөглөгдсөн бол бот. Амжилттай мэт харуулна.
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return { ok: true, attempt };
  }

  const parsed = orderSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: orderFieldErrors(parsed.error), values, attempt };
  }

  if (!checkRateLimit(`order:${await clientIp()}`, 5, 10 * 60 * 1000)) {
    return { message: RATE_LIMITED, values, attempt };
  }

  const order = parsed.data;
  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("create_order", {
    p: {
      type: order.type,
      customer_name: order.customer_name,
      phone: order.phone,
      district: order.district,
      address: order.address,
      preferred_date: order.preferred_date,
      time_slot: order.time_slot,
      note: order.note,
      items: order.items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
    },
  });

  if (error || !data?.[0]) {
    const known = error ? RPC_ERRORS[error.message] : undefined;
    if (!known) {
      console.error("create_order алдаа:", error?.code, error?.message);
      return { message: GENERIC, values, attempt };
    }
    return known.field
      ? { fieldErrors: { [known.field]: known.message }, values, attempt }
      : { message: known.message, values, attempt };
  }

  // Redirect биш: JS-гүй (progressive enhancement) үед ч хариу нь энэ хуудсанд харагдана.
  return { ok: true, orderNo: data[0].order_no, attempt };
}
