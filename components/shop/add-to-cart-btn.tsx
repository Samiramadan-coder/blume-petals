"use client";

import { toast } from "sonner";
import { useState } from "react";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { Product } from "@/types/products";
import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { addToCartAction } from "@/lib/shop-actions";

export default function AddToCartBtn({
  variant_id,
  quantity,
  message,
  item,
  isLoggedIn,
  hideText = false,
  className = "",
  iconClassName = "",
}: {
  variant_id: number;
  quantity: number;
  message: string;
  item: Product;
  isLoggedIn: boolean;
  hideText?: boolean;
  className?: string;
  iconClassName?: string;
}) {
  const router = useRouter();
  const t = useTranslations("Shop");
  const [loading, setLoading] = useState(false);

  async function addToCart() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    // A second click while the first is pending would add the product twice.
    if (loading) return;

    setLoading(true);
    const result = await addToCartAction(variant_id, quantity, message);

    if (result.success) {
      toast.success(t("AddToCartSuccess"));
      setLoading(false);
      return;
    }

    if (result.message) {
      toast.error(result.message);
      setLoading(false);
      return;
    }

    toast.error(t("AddToCartError"));
    setLoading(false);
  }

  return (
    <Button
      variant="ghost"
      aria-label={t("AddToCartAria", { name: item.name })}
      aria-busy={loading}
      onClick={addToCart}
      className={`w-full text-base h-12 cursor-pointer text-white p-5 bg-secondary hover:bg-secondary hover:text-white font-semibold ${className}`}
    >
      {loading ? (
        <Spinner />
      ) : (
        <ShoppingCart className={`size-5 ${iconClassName}`} />
      )}
      {!hideText && <span className="hidden sm:inline">{t("AddToCart")}</span>}
    </Button>
  );
}
