import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { optional } from "@/lib/optional";
import { getPublic } from "@/lib/public-api";
import { Product } from "@/types/products";
import AddOnCard from "../shop/add-on-card";
import { Pagination } from "@/types/shared";
import * as motion from "motion/react-client";
import NoDataFounded from "../reusable/no-data-founded";
import { getLocale, getTranslations } from "next-intl/server";
import PaginationTemplate from "../reusable/pagination-template";
import ProductsAddOnsSkeleton from "./skeleton/products-addons-skeleton";

async function ProductAddOnsData({
  currentAddOnsPage,
}: {
  currentAddOnsPage?: string;
}) {
  const t = await getTranslations("Shop");

  const tCommon = await getTranslations("Common");

  const response = await optional(
    getPublic<{
      data: {
        items: Product[];
        pagination: Pagination;
      };
    }>("/api/v1/products?category_type=addon", {
      params: {
        per_page: 3,
        page: currentAddOnsPage ?? "1",
      },
    }),
  );

  if (!response) {
    return <NoDataFounded label={tCommon("CantLoadData")} />;
  }

  const { data } = response;

  return (
    <>
      {data.data.items.length === 0 ? (
        <NoDataFounded label={t("EmptyStateAddOn")} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {data.data.items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: 0.1 + index * 0.2 }}
              >
                <AddOnCard item={item} />
              </motion.div>
            ))}
          </div>

          <PaginationTemplate
            currentPage={data.data.pagination.current_page}
            totalPages={data.data.pagination.last_page}
            pageLabel="addOnsPage"
          />
        </>
      )}
    </>
  );
}

export default async function ProductAddOns({
  currentAddOnsPage,
}: {
  currentAddOnsPage?: string;
}) {
  const locale = await getLocale();
  const t = await getTranslations("Shop");

  return (
    <div className="md:col-span-2">
      <h2
        className={cn("text-3xl md:text-4xl font-bold text-foreground mb-6", {
          "font-heading": locale === "en",
        })}
      >
        {t("AddSomethingExtra")}
      </h2>

      <p className="text-foreground/70 mb-4">
        {t("AddSomethingExtraDescription")}
      </p>

      <Suspense
        key={currentAddOnsPage}
        fallback={
          <ProductsAddOnsSkeleton
            className="lg:grid-cols-3"
            count={3}
            showPagination
          />
        }
      >
        <ProductAddOnsData currentAddOnsPage={currentAddOnsPage} />
      </Suspense>
    </div>
  );
}
