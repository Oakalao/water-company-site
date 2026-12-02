// DB-ийн check constraint-уудтай яг таарч байх ёстой (supabase/migrations).

export const DISTRICTS = [
  "Багануур",
  "Багахангай",
  "Баянгол",
  "Баянзүрх",
  "Налайх",
  "Сонгинохайрхан",
  "Сүхбаатар",
  "Хан-Уул",
  "Чингэлтэй",
] as const;
export type District = (typeof DISTRICTS)[number];

export const ORDER_TYPES = ["delivery", "installation", "filter_change"] as const;
export type OrderType = (typeof ORDER_TYPES)[number];

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  delivery: "Ус хүргэлт",
  installation: "Цэвэршүүлэгч суурилуулалт",
  filter_change: "Шүүлтүүр солих",
};

export const ORDER_STATUSES = ["new", "confirmed", "completed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** "completed" төлөвийн нэр захиалгын төрлөөс хамаарна. */
export function orderStatusLabel(status: OrderStatus, type: OrderType): string {
  switch (status) {
    case "new":
      return "Шинэ";
    case "confirmed":
      return "Баталгаажсан";
    case "cancelled":
      return "Цуцлагдсан";
    case "completed":
      return type === "delivery" ? "Хүргэгдсэн" : "Суурилуулсан";
  }
}

export const TIME_SLOTS = ["morning", "afternoon", "evening"] as const;
export type TimeSlot = (typeof TIME_SLOTS)[number];

export const TIME_SLOT_LABELS: Record<TimeSlot, string> = {
  morning: "Өглөө (09:00–12:00)",
  afternoon: "Өдөр (12:00–17:00)",
  evening: "Орой (17:00–20:00)",
};

export const PRODUCT_CATEGORIES = ["water", "purifier", "filter"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  water: "Савтай ус",
  purifier: "Ус цэвэршүүлэгч",
  filter: "Шүүлтүүр",
};

export const PHONE_REGEX = /^[0-9]{8}$/;
