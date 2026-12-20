"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function ShopError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Shop.Title")}
      description={t("Shop.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
