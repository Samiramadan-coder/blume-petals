"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function LoginError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Login.Title")}
      description={t("Login.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
