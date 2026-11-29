import type { AppSettings } from "@/types/landing";

export type ContactLinkKey = "instagram" | "whatsapp" | "email" | "phone";

export type ContactLink = {
  key: ContactLinkKey;
  href: string;
  label: string;
};

const ORDER: ContactLinkKey[] = ["instagram", "whatsapp", "email", "phone"];

const clean = (value: string | null | undefined) => value?.trim() || null;

/**
 * Turns the store's `connect` settings into a list of renderable links,
 * skipping any channel the admin hasn't filled in. A channel needs a URL to be
 * shown (a null href crashes <Link>); its label falls back to the URL.
 */
export function getContactLinks(
  connect: AppSettings["connect"] | null | undefined,
  order: ContactLinkKey[] = ORDER,
): ContactLink[] {
  if (!connect) return [];

  return order.flatMap((key) => {
    const href = clean(connect[`${key}_url`]);
    if (!href) return [];

    return [{ key, href, label: clean(connect[key]) ?? href }];
  });
}
