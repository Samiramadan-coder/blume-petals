"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function TermsError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Terms.Title")}
      description={t("Terms.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
