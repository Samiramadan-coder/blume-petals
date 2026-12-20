import { useTranslations } from "next-intl";
import PageTitle from "@/components/account/shared/page-title";
import LoadingProfile from "@/components/account/profile/loading-profile";

export default function ProfileLoading() {
  const t = useTranslations("Account.Profile");

  return (
    <div className="space-y-6" aria-busy="true">
      <PageTitle title={t("Title")} />
      <LoadingProfile />
    </div>
  );
}
