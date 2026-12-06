import { headers } from "next/headers";

type Bucket = { count: number; resetAt: number };

// In-memory and per server instance: best-effort protection only.
// For real protection across serverless instances, back this with a shared store (e.g. Redis).
const buckets = new Map<string, Bucket>();

/** Returns true if the action is allowed, false if the limit was reached. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count++;
  return true;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
