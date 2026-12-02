// NEXT_PUBLIC_* утгыг build үед inline хийдэг тул process.env.<НЭР>-ийг шууд бичнэ.
// Энд зөвхөн нийтэд ил байж болох утгууд. Нууц түлхүүр энд хэзээ ч орохгүй.

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Орчны хувьсагч дутуу байна: ${name} (.env.local-ийг шалгана уу)`);
  }
  return value;
}

export const supabaseEnv = {
  url: required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  publishableKey: required(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
};
