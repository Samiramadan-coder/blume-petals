import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import PageTitle from "@/components/account/shared/page-title";
import { OrdersSkeleton } from "@/components/account/orders/orders-skeleton";

export default function OrdersLoading() {
  const t = useTranslations("Account.Orders");

  return (
    <div className="space-y-6" aria-busy="true">
      <PageTitle title={t("Title")} />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-24 rounded-full" />
        ))}
      </div>

      <OrdersSkeleton />
    </div>
  );
}
