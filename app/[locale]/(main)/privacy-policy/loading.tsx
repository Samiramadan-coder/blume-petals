import { useTranslations } from "next-intl";
import LegalSkeleton from "@/components/reusable/legal-skeleton";

export default function PrivacyLoading() {
  const t = useTranslations("Metadata.Privacy");

  return <LegalSkeleton title={t("Title")} />;
}
