"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function OccasionsError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Occasions.Title")}
      description={t("Occasions.Description")}
      action={{ href: "/shop", label: t("Actions.Shop") }}
    />
  );
}
