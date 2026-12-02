import { siteConfig } from "@/config/site";

const moneyFormatter = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  // "symbol" нь зарим браузерт "MNT" гэж гарна; narrowSymbol үргэлж ₮.
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

// Бүх газар "2026 оны 12-р сарын 3" (month: short) хэлбэрээр нэгтгэнэ.
const dateFormatter = new Intl.DateTimeFormat(siteConfig.locale, {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: siteConfig.timeZone,
});

const dateTimeFormatter = new Intl.DateTimeFormat(siteConfig.locale, {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: siteConfig.timeZone,
});

/** 15000 → "₮15,000" (mn-MN) */
export function formatMNT(amount: number): string {
  // Node, браузерын ICU тэмдэгт ба тооны хооронд зай өөр тавьдаг тул (hydration зөрөх)
  // зайг хасаж нэг хэлбэрт оруулна.
  return moneyFormatter
    .formatToParts(amount)
    .filter((part) => part.type !== "literal")
    .map((part) => part.value)
    .join("");
}

/** "2026-12-05" эсвэл Date → "2026 оны 12-р сарын 5" */
export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return dateFormatter.format(date);
}

export function formatDateTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return dateTimeFormatter.format(date);
}

/** Улаанбаатарын цагаар өнөөдрийн огноо "YYYY-MM-DD" хэлбэрээр. */
export function todayInUlaanbaatar(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: siteConfig.timeZone,
  }).format(new Date());
}
