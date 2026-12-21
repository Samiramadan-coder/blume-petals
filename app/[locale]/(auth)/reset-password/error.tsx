"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function ResetPasswordError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("ResetPassword.Title")}
      description={t("ResetPassword.Description")}
      action={{ href: "/login", label: t("Actions.Login") }}
    />
  );
}
