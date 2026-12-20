"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function RegisterError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Register.Title")}
      description={t("Register.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
