"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function BuilderError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      variant="section"
      title={t("Builder.Title")}
      description={t("Builder.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
