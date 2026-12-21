"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function ContactError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Contact.Title")}
      description={t("Contact.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
