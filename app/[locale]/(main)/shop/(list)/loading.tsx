import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import ListOfProductsSkeleton from "@/components/shop/skeleton/list-of-product-skeleton";

export default function ShopLoading() {
  const t = useTranslations("Shop");

  return (
    <main aria-busy="true">
      <section className="bg-linear-to-br from-muted via-background to-background pt-10 md:pt-16">
        <div className="container max-w-7xl">
          <h1 className="mb-2 text-4xl font-bold text-foreground md:text-5xl ltr:font-heading">
            {t("Title")}
          </h1>

          <p className="text-lg text-foreground/60">{t("Description")}</p>
        </div>
      </section>

      <div className="container max-w-7xl py-25">
        <div className="grid grid-cols-1 items-start md:grid-cols-3 lg:grid-cols-4">
          <div className="hidden space-y-6 pe-8 md:block">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>

          {/* Takes the place of the mobile filter button. */}
          <Skeleton className="mb-2 size-8 md:hidden" />

          <ListOfProductsSkeleton />
        </div>
      </div>
    </main>
  );
}
