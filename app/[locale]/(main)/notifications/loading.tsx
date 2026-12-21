import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import NotificationsPageSkeleton from "@/components/notifications/notification-page-skeleton";

export default function NotificationsLoading() {
  const t = useTranslations("Notifications");

  return (
    <main aria-busy="true">
      <div className="container max-w-5xl py-20 min-h-[50vh]">
        <div className="space-y-6">
          <div className="space-y-4">
            <h1 className="text-2xl font-bold">{t("Title")}</h1>
            <Skeleton className="h-10 w-72 max-w-full" />
          </div>

          <NotificationsPageSkeleton />
        </div>
      </div>
    </main>
  );
}
