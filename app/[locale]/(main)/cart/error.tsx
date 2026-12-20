"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

// Catches errors thrown by (checkout)/layout.tsx, which loads the cart. The
// pages inside it have their own error.tsx.
export default function CartLayoutError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Cart.Title")}
      description={t("Cart.Description")}
      action={{ href: "/shop", label: t("Actions.Shop") }}
    />
  );
}
