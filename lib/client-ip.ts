/**
 * The API rate-limits per IP, but every request reaches it from this server.
 * These helpers pass the visitor's own IP along so each visitor gets their own
 * allowance (the API must trust this server as a proxy for it to count).
 *
 * Exactly one address is sent, never the incoming X-Forwarded-For chain: its
 * left side is whatever the visitor typed, so forwarding it would let anyone
 * pick a new IP per request and skip the limit.
 */
export function getClientIp(headers: Pick<Headers, "get">): string | null {
  // Set by Cloudflare, which overwrites any value the visitor sends.
  const cloudflareIp = headers.get("cf-connecting-ip")?.trim();
  if (cloudflareIp) return cloudflareIp;

  // Without Cloudflare: the last entry is the one our own web server added.
  return headers.get("x-forwarded-for")?.split(",").pop()?.trim() || null;
}

/** Headers to spread into an uncached API request. */
export function clientIpHeaders(
  headers: Pick<Headers, "get">,
): Record<string, string> {
  const ip = getClientIp(headers);
  return ip ? { "X-Forwarded-For": ip } : {};
}
