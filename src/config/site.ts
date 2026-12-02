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

  // Брэндийн үндсэн өнгө (дизайн системийн алхамд эцэслэнэ)
  colors: {
    primary: "#0b5c8a",
    accent: "#3fb6c9",
  },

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
