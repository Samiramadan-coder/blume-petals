import { useTranslations } from "next-intl";
import PageTitle from "@/components/account/shared/page-title";
import LoadingAddresses from "@/components/account/addresses/loading-addresses";

export default function AddressesLoading() {
  const t = useTranslations("Account.Address");

  return (
    <div className="space-y-6" aria-busy="true">
      <PageTitle title={t("Title")} />
      <LoadingAddresses />
    </div>
  );
}
