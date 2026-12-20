"use client";

import { cn } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { PackageX } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import ApiImage from "../reusable/api-image";
import UpdateQuantity from "./update-quantity";
import DeleteFromCart from "./delete-form-cart";
import { useCart } from "@/providers/cart-provider";
import NoDataFounded from "../reusable/no-data-founded";
import { Card, CardContent } from "@/components/ui/card";

export default function CardItems() {
  const { items } = useCart();
  const t = useTranslations("Shop");

  return (
    <>
      {items.length > 0 ? (
        items.map((item) => {
          const name = item.product?.name ?? "";
          const imageUrl = item.design?.image_url ?? item.product?.image_url;

          return (
            <Card className="w-full rounded-xl border-0 bg-white" key={item.id}>
              <CardContent
                className={cn("flex items-center gap-4 px-4", {
                  "opacity-70": !item.variant.in_stock,
                })}
              >
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl">
                  {imageUrl && (
                    <ApiImage
                      src={imageUrl}
                      alt={name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col self-stretch">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="flex items-center gap-2 text-sm md:text-lg font-semibold text-foreground">
                        {/* A design's product is only its template. */}
                        {item.design || !item.product?.slug ? (
                          name
                        ) : (
                          <Link
                            href={`/shop/${item.product.slug}`}
                            prefetch={false}
                          >
                            {name}
                          </Link>
                        )}
                        {item.design && (
                          <Badge className="text-sm py-1.5 bg-secondary/30 text-secondary">
                            {t("CustomDesign")}
                          </Badge>
                        )}
                        {!item.variant.in_stock && (
                          <PackageX className="size-5 text-red-400" />
                        )}
                      </h3>
                      <p className="mt-1 text-xs md:text-sm text-muted-foreground">
                        {t("Size")}: {item.variant.size}
                      </p>
                      {!item.variant.in_stock && (
                        <p className="mt-1 text-xs md:text-sm text-red-400 italic underline">
                          {t("OutOfStock")}
                        </p>
                      )}
                    </div>
                    <DeleteFromCart itemId={item.id} productName={name} />
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-4">
                    <p className="text-sm md:text-lg font-semibold text-primary">
                      {/* Not the variant's price: for a custom design that is
                          the empty template, without its flowers. */}
                      {t("AED")} {item.unit_price}
                    </p>
                    <UpdateQuantity
                      itemId={item.id}
                      initialQuantity={item.qty}
                      productName={name}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      ) : (
        <NoDataFounded label={t("EmptyCartState")} />
      )}
    </>
  );
}
