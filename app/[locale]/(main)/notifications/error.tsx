"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function NotificationsError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Notifications.Title")}
      description={t("Notifications.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
