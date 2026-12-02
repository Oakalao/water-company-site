import "server-only";
import { headers } from "next/headers";

// Энгийн in-memory rate limit (IP-ээр). Serverless дээр instance тус бүрт тусдаа тул
// зөвхөн эхний давхарга. Үндсэн хамгаалалт нь DB-ийн утасны дугаараар хийх trigger.

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** `limit` удаа / `windowMs` хугацаанд. Хэтэрвэл false. */
export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [k, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}
