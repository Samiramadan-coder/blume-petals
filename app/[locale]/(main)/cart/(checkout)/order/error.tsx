"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function CheckoutError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Checkout.Title")}
      description={t("Checkout.Description")}
      action={{ href: "/cart", label: t("Actions.Cart") }}
    />
  );
}
