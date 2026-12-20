"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function ProductError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Product.Title")}
      description={t("Product.Description")}
      action={{ href: "/shop", label: t("Actions.Shop") }}
    />
  );
}
