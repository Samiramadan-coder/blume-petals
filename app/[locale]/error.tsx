"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

// Last resort: catches what the routes' own error.tsx files can't, i.e. errors
// thrown by the layouts above them (AppHeader / AppFooter fetch data in the
// (main) layout). Without it those errors replace the whole document with
// Next's fatal "This page couldn't load" screen.
export default function GeneralError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      title={t("General.Title")}
      description={t("General.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
