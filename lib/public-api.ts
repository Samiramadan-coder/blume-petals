import { getLocale } from "next-intl/server";
import { http, type RequestConfig } from "@/lib/http";

/** How long public content (home page, footer, filters) is cached, in seconds. */
export const PUBLIC_REVALIDATE_SECONDS = 60;

/**
 * GET public content in a Server Component, cached once per locale and shared
 * by all visitors.
 *
 * Next.js includes every request header in the cache key, so the request is
 * sent without the visitor's token or IP; with them, each visitor would get a
 * separate cache entry. Never use this for data that depends on who is asking.
 */
export async function getPublic<T>(
  path: string,
  {
    params,
    revalidate = PUBLIC_REVALIDATE_SECONDS,
  }: { params?: RequestConfig["params"]; revalidate?: number } = {},
) {
  return http.get<T>(path, {
    params,
    anonymous: true,
    headers: { "Accept-Language": await getLocale() },
    next: { revalidate },
  });
}
