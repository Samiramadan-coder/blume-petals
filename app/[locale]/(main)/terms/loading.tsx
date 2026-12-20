import { useTranslations } from "next-intl";
import LegalSkeleton from "@/components/reusable/legal-skeleton";

export default function TermsLoading() {
  const t = useTranslations("Metadata.Terms");

  return <LegalSkeleton title={t("Title")} />;
}
