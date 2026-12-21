"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function PrivacyError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Privacy.Title")}
      description={t("Privacy.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
