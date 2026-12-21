"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function WishlistError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      variant="section"
      title={t("Wishlist.Title")}
      description={t("Wishlist.Description")}
      action={{ href: "/shop", label: t("Actions.Shop") }}
    />
  );
}
