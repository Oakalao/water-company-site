// Компанийн бүх мэдээлэл ЗӨВХӨН энд. Нэр, утас, хаягийг өөр газар шууд бичихгүй.
// Түр утгууд — бодит мэдээллээр солиход бүх сайт шинэчлэгдэнэ.

export const siteConfig = {
  name: "Цэнгэг Ус",
  shortName: "Цэнгэг Ус",
  tagline: "Ундны ус хүргэлт, ус цэвэршүүлэгч суурилуулалт",
  description:
    "Улаанбаатар хотод савтай ундны ус хүргэж, гэр, оффист ус цэвэршүүлэгч суурилуулж, шүүлтүүр сольдог үйлчилгээ.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "mn-MN",
  currency: "MNT",
  timeZone: "Asia/Ulaanbaatar",

  logo: {
    src: "/logo.svg",
    alt: "Цэнгэг Ус лого",
  },

  // Брэндийн өнгө — ЦОРЫН ГАНЦ эх сурвалж. layout.tsx эдгээрийг <html>-д
  // CSS хувьсагч болгож, globals.css-ийн Tailwind theme тэднийг ашиглана.
  colors: {
    bg: "#F2F6F5",
    ink: "#0D3446",
    primary: "#1F7A80",
    accent: "#5AA6D6", // зөвхөн чимэглэл — текстэд бүү хэрэглэ (2.45:1)
    line: "#C9D6D4", // зөвхөн чимэглэлийн шугам
    // AA-д зориулсан туслах өнгө (контрастыг bg #F2F6F5 дээр шалгасан)
    muted: "#4A6670", // туслах текст 5.63:1
    field: "#6E8A90", // оролтын хүрээ 3.38:1 (WCAG 1.4.11)
    danger: "#B42318", // алдаа 6.03:1
    primaryDark: "#17626A", // товч hover, цагаан текст 7.02:1
    accentTint: "#DDEDF7", // badge дэвсгэр, ink текст 10.98:1
    primaryTint: "#D6EBEA", // badge дэвсгэр, ink текст 10.60:1
    white: "#FFFFFF",
  },

  nav: [
    { href: "/uilchilgee", label: "Үйлчилгээ" },
    { href: "/buteegdekhuun", label: "Бүтээгдэхүүн" },
    { href: "/asuult", label: "Түгээмэл асуулт" },
    { href: "/kholboo-barikh", label: "Холбоо барих" },
  ],
  orderCta: { href: "/zakhialga", label: "Захиалах" },

  contact: {
    phone: "77001234",
    phoneDisplay: "7700-1234",
    email: "info@example.mn",
    address: "Улаанбаатар, Сүхбаатар дүүрэг, 1-р хороо, Жишээ гудамж 10",
    workingHours: [
      { days: "Даваа – Баасан", hours: "09:00 – 19:00" },
      { days: "Бямба – Ням", hours: "10:00 – 17:00" },
    ],
    // Google Maps embed холбоос (Share → Embed a map → src утга)
    mapEmbedUrl:
      "https://www.google.com/maps?q=47.9184,106.9177&z=15&output=embed",
  },

  social: [
    { label: "Facebook", href: "https://facebook.com/" },
    { label: "Instagram", href: "https://instagram.com/" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
