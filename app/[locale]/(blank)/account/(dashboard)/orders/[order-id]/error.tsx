"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function OrderError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      variant="card"
      title={t("Order.Title")}
      description={t("Order.Description")}
      action={{ href: "/account/orders", label: t("Actions.Orders") }}
    />
  );
}
