"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function AboutError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("About.Title")}
      description={t("About.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
