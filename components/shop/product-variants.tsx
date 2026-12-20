"use client";

import { toast } from "sonner";
import { cn, discountPercent, htmlToText } from "@/lib/utils";
import { useState } from "react";
import { Input } from "../ui/input";
import { Rating } from "../ui/rating";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import AddToCartBtn from "./add-to-cart-btn";
import { Card, CardContent } from "../ui/card";
import { Minus, Plus, Van } from "lucide-react";
import AddToFavoriteBtn from "./add-to-favorite-btn";
import { useLocale, useTranslations } from "next-intl";
import { ProductDetails as ProductDetailsType } from "@/types/products";

export default function ProductVariants({
  token,
  productDetails,
}: {
  token: string | undefined;
  productDetails: ProductDetailsType;
}) {
  const MIN_QUANTITY = 1;
  const locale = useLocale();
  const t = useTranslations("Shop");
  const [quantity, setQuantity] = useState(1);
  const [messageText, setMessageText] = useState("");
  // The id, not the variant itself, so a refresh brings in its new price and
  // stock. Starts on the first size that can be bought.
  const [activeVariantId, setActiveVariantId] = useState(
    () =>
      (
        productDetails.variants.find((variant) => variant.in_stock) ??
        productDetails.variants[0]
      )?.id,
  );
  const activeVariant =
    productDetails.variants.find((variant) => variant.id === activeVariantId) ??
    productDetails.variants[0];
  const deliveryText = htmlToText(productDetails.eta_text);

  const updateQuantity = (nextQuantity: number) => {
    if (!Number.isFinite(nextQuantity)) {
      setQuantity(MIN_QUANTITY);
      return;
    }

    setQuantity(Math.max(Math.floor(nextQuantity), MIN_QUANTITY));
  };

  return (
    <div className="space-y-6">
      <h1
        className={cn("text-3xl md:text-5xl font-bold text-foreground", {
          "font-heading": locale === "en",
        })}
      >
        {productDetails.name}
      </h1>
      <div className="bg-white inline-block py-2 px-4 rounded-full">
        <Rating
          rating={+productDetails.rating_avg}
          count={productDetails.rating_count}
          showReviewsText={true}
          reviewsTextClassName="text-base"
        />
      </div>

      <p className="text-2xl md:text-4xl font-bold text-primary">
        {t("AED")} {activeVariant?.price ?? productDetails.price_from}
        {activeVariant &&
          discountPercent(activeVariant.price, activeVariant.compare_at_price) >
            0 && (
          <span className="line-through ms-2 text-muted-foreground/40 font-medium">
            {t("AED")} {activeVariant.compare_at_price}
          </span>
        )}
      </p>

      {activeVariant?.contains?.length ? (
        <div className="space-y-3">
          <h3 className="text-base text-foreground/70 font-semibold">
            {t("BouquetComposition")}
          </h3>
          <div className="space-y-1.5">
            {activeVariant.contains.map((item) => (
              <div className="flex items-center" key={item.name}>
                <span className="text-foreground text-sm">✓ {item.name}</span>
                <span className="text-sm text-muted-foreground ms-1">
                  ({item.qty}) {t("Stems")}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        <p className="font-semibold text-foreground mb-3">{t("Size")}</p>
        <div className="flex gap-3 flex-wrap">
          {productDetails.variants.map((variant) => (
            <Button
              variant="outline"
              aria-pressed={variant.id === activeVariant?.id}
              key={variant.id}
              onClick={() => {
                setActiveVariantId(variant.id);
                setQuantity(1);
              }}
              className={cn(
                `rounded-full font-bold w-14 h-14 border-2 border-muted cursor-pointer hover:bg-transparent hover:border-primary`,
                {
                  "bg-primary hover:bg-primary text-white border-primary hover:text-white":
                    variant.id === activeVariant?.id,
                },
              )}
            >
              {variant.size}
            </Button>
          ))}
        </div>
      </div>

      {!activeVariant?.in_stock ? (
        <p className="text-red-400 bg-red-100 py-2 rounded-lg text-sm underline text-center font-semibold">
          {t("OutOfStock")}
        </p>
      ) : (
        <>
          <div className="space-y-3">
            <p className="font-semibold text-foreground mb-3">
              {t("PersonalMessage")}
            </p>
            <Textarea
              className="h-40 border-border"
              aria-label={t("PersonalMessage")}
              placeholder={t("PersonalMessagePlaceholder")}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
            />
          </div>

          <Card className="bg-secondary/10 border-l-4 border-secondary rounded-lg p-3">
            <CardContent className="flex items-center gap-4 p-0">
              <Van className="size-6 shrink-0 text-secondary" />
              <div>
                <p className="font-semibold text-base text-foreground">
                  {t("EstimatedDelivery")}
                </p>
                <p className="text-sm text-foreground/60 mt-1">
                  {deliveryText || t("ShippingMethod1")}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <div className="self-stretch flex items-center overflow-hidden rounded-md border-2 border-primary/30 bg-background">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={quantity === 1}
                onClick={() => updateQuantity(quantity - 1)}
                aria-label={t("DecreaseQuantity", {
                  name: productDetails.name,
                })}
                className="h-full w-10 shrink-0 rounded-none text-primary hover:bg-primary/10 hover:text-primary disabled:opacity-30"
              >
                <Minus className="size-4" />
              </Button>

              <Input
                type="text"
                value={quantity}
                readOnly
                inputMode="numeric"
                aria-label={t("Quantity")}
                className="h-full w-11 rounded-none border-0 bg-transparent px-0 text-center text-sm font-semibold shadow-none focus-visible:ring-0"
              />

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (quantity >= activeVariant.available_stock) {
                    toast.error(t("MaximumQuantityReached"));
                    return;
                  }

                  updateQuantity(quantity + 1);
                }}
                aria-label={t("IncreaseQuantity", {
                  name: productDetails.name,
                })}
                className="h-full w-10 shrink-0 rounded-none text-primary hover:bg-primary/10 hover:text-primary"
              >
                <Plus className="size-4" />
              </Button>
            </div>

            <div className="flex-1">
              <AddToFavoriteBtn
                product={productDetails}
                isLoggedIn={!!token}
                version="wishlist-page"
              />
            </div>

            <div className="flex-1">
              <AddToCartBtn
                item={productDetails}
                isLoggedIn={!!token}
                variant_id={activeVariant.id}
                quantity={quantity}
                message={messageText}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
