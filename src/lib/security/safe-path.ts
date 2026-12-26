/**
 * Returns `next` only when it stays on this site. Browsers read a backslash as
 * a slash, so "/\\evil.com" leaves the origin even though it starts with a
 * single "/" · resolving it is the only check that matches the browser.
 */
export function safeInternalPath(
  next: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!next || !next.startsWith("/")) return fallback;
  const base = "https://internal.invalid";
  try {
    const url = new URL(next, base);
    if (url.origin !== base) return fallback;
    const path = url.pathname + url.search + url.hash;
    // "/.//evil.com" resolves to a path that is itself protocol-relative.
    return path.startsWith("//") ? fallback : path;
  } catch {
    return fallback;
  }
}
