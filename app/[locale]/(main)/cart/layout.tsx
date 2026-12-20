import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Shop");

  return {
    title: t("MyCart"),
    // Private, per-user pages (cart and checkout): keep them out of search.
    robots: { index: false, follow: false },
  };
}

// Outside loading.tsx on purpose: nothing has streamed yet, so signed-out
// visitors (and crawlers) get a real redirect instead of a 200 with a skeleton.
export default async function CartAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await cookies()).has("token")) redirect("/login");

  return children;
}
