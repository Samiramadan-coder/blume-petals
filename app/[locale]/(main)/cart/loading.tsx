"use client";

import { usePathname } from "@/i18n/navigation";
import CartSkeleton from "@/components/shop/skeleton/cart-skeleton";
import CheckoutSkeleton from "@/components/shop/skeleton/checkout-skeleton";

// Shown while (checkout)/layout.tsx loads the cart. That layout is shared by
// the cart and checkout pages, so the skeleton follows the URL.
export default function CartLayoutLoading() {
  return usePathname() === "/cart/order" ? (
    <CheckoutSkeleton />
  ) : (
    <CartSkeleton />
  );
}
