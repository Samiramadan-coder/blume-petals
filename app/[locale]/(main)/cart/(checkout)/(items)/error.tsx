"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function CartError(props: ErrorPageProps) {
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
