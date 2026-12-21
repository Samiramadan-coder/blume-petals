"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function ForgotPasswordError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("ForgotPassword.Title")}
      description={t("ForgotPassword.Description")}
      action={{ href: "/login", label: t("Actions.Login") }}
    />
  );
}
