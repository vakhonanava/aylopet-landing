import { headers } from "next/headers";

const windows = new Map<string, { count: number; resetAt: number }>();

/**
 * Per-visitor cap for public form actions. Counts live in the server
 * instance's memory, so this slows scripted abuse but is not a hard limit
 * across instances · the platform firewall is the place for that.
 */
export async function isRateLimited(
  action: string,
  limit: number,
  windowMs = 60_000,
): Promise<boolean> {
  const list = await headers();
  const ip =
    list.get("x-real-ip") ??
    list.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const now = Date.now();
  if (windows.size > 5_000) {
    for (const [key, entry] of windows) if (entry.resetAt <= now) windows.delete(key);
  }
  const key = `${action}:${ip}`;
  const entry = windows.get(key);
  if (!entry || entry.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}
