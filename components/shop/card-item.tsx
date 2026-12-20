import ApiImage from "@/components/reusable/api-image";
import { cn, discountPercent } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { Rating } from "../ui/rating";
import { cookies } from "next/headers";
import { Link } from "@/i18n/navigation";
import { Product } from "@/types/products";
import { Card, CardContent } from "../ui/card";
import { getTranslations } from "next-intl/server";
import AddToFavoriteBtn from "./add-to-favorite-btn";

export default async function CardItem({
  item,
  cardClassName,
  cardContentClassName,
  imageClassName,
  imageLoading = "lazy",
  showCategory = true,
  titleClassName,
  priceClassName,
}: {
  item: Product;
  cardClassName?: string;
  cardContentClassName?: string;
  imageClassName?: string;
  imageLoading?: "eager" | "lazy";
  showCategory?: boolean;
  titleClassName?: string;
  priceClassName?: string;
}) {
  const cookieStore = await cookies();
  const t = await getTranslations("Shop");
  const isLoggedIn = Boolean(cookieStore.get("token")?.value);
  const isOutOfStock = item.variants.every((variant) => !variant.in_stock);
  const saleVariant = item.variants.find(
    (variant) => discountPercent(variant.price, variant.compare_at_price) > 0,
  );
  const percentageOff = saleVariant
    ? discountPercent(saleVariant.price, saleVariant.compare_at_price)
    : 0;
  // `price_from` is the cheapest variant, so the crossed-out price shown next
  // to it has to come from that same variant (not simply the first one).
  const cheapestVariant =
    item.variants.find((variant) => +variant.price === +item.price_from) ??
    item.variants[0];
  const compareAtPrice =
    cheapestVariant &&
    +cheapestVariant.price < Number(cheapestVariant.compare_at_price)
      ? cheapestVariant.compare_at_price
      : null;

  return (
    <Card
      className={cn(
        "group relative overflow-hidden bg-background p-0 rounded-lg cursor-pointer",
        cardClassName,
      )}
    >
      <Link
        href={`/shop/${item.slug}`}
        prefetch={false}
        aria-label={t("ViewProduct", { name: item.name })}
        className="absolute inset-0 z-10 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      />

      <CardContent className="px-0">
        <div
          className={cn(
            "overflow-hidden relative aspect-5/5 rounded-lg w-full",
            imageClassName,
            isOutOfStock && "opacity-50",
          )}
        >
          <ApiImage
            src={item.image_url}
            alt={item.name}
            fill
            loading={imageLoading}
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />

          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 motion-reduce:transition-none" />

          <div className="absolute z-20 top-0 left-0 p-4 w-full flex items-center justify-between">
            <div className="flex gap-2">
              {item.is_new && (
                <Badge className="text-white bg-secondary text-xs h-6">
                  ✨ {t("New")}
                </Badge>
              )}
              {saleVariant && (
                <Badge className="text-white bg-red-500 text-xs h-6">
                  🔥 {percentageOff}% {t("Off")}
                </Badge>
              )}
              {item.is_best_seller && (
                <Badge className="text-white bg-primary text-xs h-6">
                  🏆 {t("Bestseller")}
                </Badge>
              )}
              {isOutOfStock && (
                <Badge className="text-white bg-gray-500 text-xs h-6">
                  {t("OutOfStock")}
                </Badge>
              )}
            </div>

            <AddToFavoriteBtn product={item} isLoggedIn={isLoggedIn} />
          </div>
        </div>

        <div className={cn("flex flex-col pt-4 px-1", cardContentClassName)}>
          {showCategory && item.category && (
            <Badge className="h-6 px-2 mb-2 text-secondary bg-border font-semibold text-xs">
              {item.category?.name}
            </Badge>
          )}
          <p
            dangerouslySetInnerHTML={{ __html: item.name }}
            className={cn(
              "text-base font-semibold leading-snug mb-1.5 text-foreground group-hover:text-primary!",
              titleClassName,
            )}
          ></p>
          <div className="mb-3">
            <Rating rating={+item.rating_avg} count={item.rating_count} />
          </div>
          <p className={cn("text-base font-bold text-primary", priceClassName)}>
            {t("AED")} {item.price_from}
            {compareAtPrice && (
              <span className="font-normal line-through ms-2 text-sm text-foreground/50">
                {t("AED")} {compareAtPrice}
              </span>
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
