import { http } from "@/lib/http";
import { CartProvider } from "@/providers/cart-provider";
import { CartItem, Summary } from "@/types/products";
import type { ReactNode } from "react";

// Shared by the cart and checkout pages and re-rendered after every cart
// change, so it loads the cart only. What checkout needs on top of that is
// loaded by its own page.
export default async function CartLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { data } = await http.get<{
    data: {
      cart: {
        items: CartItem[];
        summary: Summary;
      };
    };
  }>("/api/v1/cart", {
    next: {
      tags: ["cart"],
    },
  });

  return (
    <CartProvider
      initialItems={data.data.cart.items}
      initialSummary={data.data.cart.summary}
    >
      {children}
    </CartProvider>
  );
}
