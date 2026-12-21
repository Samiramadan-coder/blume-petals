"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Product } from "@/types/products";
import AddToCartBtn from "./add-to-cart-btn";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export default function AddOnCardAddVariantToCart({
  item,
  isLoggedIn,
}: {
  item: Product;
  isLoggedIn: boolean;
}) {
  const t = useTranslations("Shop");
  const [quantity, setQuantity] = useState(1);

  const updateQuantity = (nextQuantity: number) => {
    if (!Number.isFinite(nextQuantity)) {
      setQuantity(1);
      return;
    }

    setQuantity(Math.max(Math.floor(nextQuantity), 1));
  };

  if (!item.variants[0]?.in_stock) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex h-10 items-center overflow-hidden rounded-lg border-2 border-primary/30">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={quantity === 1}
          onClick={() => updateQuantity(quantity - 1)}
          aria-label={t("DecreaseQuantity", { name: item.name })}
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
            if (quantity >= item.variants[0].available_stock) {
              toast.error(t("MaximumQuantityReached"));
              return;
            }

            updateQuantity(quantity + 1);
          }}
          aria-label={t("IncreaseQuantity", { name: item.name })}
          className="h-full w-10 shrink-0 rounded-none text-primary hover:bg-primary/10 hover:text-primary"
        >
          <Plus className="size-4" />
        </Button>
      </div>

      <AddToCartBtn
        item={item}
        isLoggedIn={isLoggedIn}
        message=""
        quantity={quantity}
        variant_id={item.variants[0]?.id}
        hideText
        className="size-10 shrink-0 rounded-full bg-primary p-0 text-white shadow-sm transition-transform hover:scale-105 hover:bg-primary/90 active:scale-95"
        iconClassName="size-4!"
      />
    </div>
  );
}
