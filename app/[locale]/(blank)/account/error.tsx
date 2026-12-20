"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

// Catches errors thrown by (dashboard)/layout.tsx, which loads the user for the
// sidebar. The pages inside it have their own error.tsx.
export default function AccountError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      variant="section"
      title={t("Account.Title")}
      description={t("Account.Description")}
      action={{ href: "/", label: t("Actions.Home") }}
    />
  );
}
