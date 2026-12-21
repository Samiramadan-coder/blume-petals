"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function HomeError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("Home.Title")}
      description={t("Home.Description")}
      action={{ href: "/shop", label: t("Actions.Shop") }}
    />
  );
}
