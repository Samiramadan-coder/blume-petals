import { http } from "@/lib/http";
import { optional } from "@/lib/optional";
import { Product } from "@/types/products";
import CardItem from "@/components/shop/card-item";
import CardItems from "@/components/shop/card-items";
import CartHeader from "@/components/shop/cart-header";
import CardSummary from "@/components/shop/card-summary";
import { getLocale, getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";

export default async function CartPage() {
  const locale = await getLocale();
  const t = await getTranslations("Shop");

  // Only suggestions: the cart has to stay usable without them.
  const suggestions = await optional(
    http.get<{
      data: {
        items: Product[];
      };
    }>(`/api/v1/products`, {
      params: {
        sort: "rating",
        made_to_order: 0,
        per_page: 3,
      },
      // This page re-renders after every cart change. The hearts depend on the
      // wishlist, so the same tag refreshes them.
      next: {
        tags: ["wishlist-count"],
        revalidate: 120,
      },
    }),
  );
  const suggestedProducts = suggestions?.data.data.items ?? [];

  return (
    <main>
      <div className="container max-w-7xl py-20 min-h-[50vh]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6">
          <div className="md:col-span-2 space-y-6">
            <CartHeader />

            <CardItems />

            {suggestedProducts.length > 0 && (
              <>
                <h3
                  className={cn(
                    "text-2xl font-bold text-foreground",
                    locale === "en" && "font-heading",
                  )}
                >
                  {t("YouMightAlsoLike")}
                </h3>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {suggestedProducts.map((item) => (
                    <div key={item.id}>
                      <CardItem item={item} imageClassName="h-[320px]" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="w-full max-w-md space-y-6 bg-[#fcfaf8]">
            <CardSummary />
          </div>
        </div>
      </div>
    </main>
  );
}
