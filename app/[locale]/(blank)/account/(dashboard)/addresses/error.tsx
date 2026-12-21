"use client";

import { useTranslations } from "next-intl";
import RouteError, {
  type ErrorPageProps,
} from "@/components/reusable/route-error";

export default function AddressesError(props: ErrorPageProps) {
  const t = useTranslations("Errors");

  return (
    <RouteError
      {...props}
      variant="card"
      title={t("Addresses.Title")}
      description={t("Addresses.Description")}
    />
  );
}
