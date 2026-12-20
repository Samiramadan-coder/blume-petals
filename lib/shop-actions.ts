"use server";

import { updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { http, HttpError, ValidationError } from "./http";
import { Coupon, CouponFormValues } from "@/types/products";
import { OrderItem } from "@/types/account";

// Add Or Remove Product to Wishlist
type AddToWishlistResponse = { success: boolean };

export async function addToWishlistAction(
  isFav: boolean,
  productSlug: string,
): Promise<AddToWishlistResponse> {
  const method = isFav ? "delete" : "post";

  try {
    await http[method](`/api/v1/products/${productSlug}/favorite`);
    updateTag("wishlist-count");
    return { success: true };
  } catch (error) {
    // A 401 redirects to logout; don't report it as a failed request.
    unstable_rethrow(error);
    console.error("Error adding to wishlist:", error);
    return { success: false };
  }
}

// Add Product to Cart
type AddToCartResponse =
  | { success: true }
  | { success: false; message?: string };

export async function addToCartAction(
  variantId: number,
  quantity: number,
  message: string,
): Promise<AddToCartResponse> {
  try {
    await http.post(`/api/v1/cart/items`, {
      variant_id: variantId,
      qty: quantity,
      message_text: message,
    });
    updateTag("cart-count");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error adding to cart:", error);
    if (error instanceof ValidationError) {
      return {
        success: false,
        // Without a reason the caller shows its own translated message.
        message: Object.values(error.errors).flat().join(", ") || undefined,
      };
    }
    return { success: false };
  }
}

// Remove Product from Cart
type RemoveFromCartResponse = { success: boolean };

export async function removeFromCartAction(
  itemId: number,
): Promise<RemoveFromCartResponse> {
  try {
    await http.delete(`/api/v1/cart/items/${itemId}`);
    updateTag("cart-count");
    updateTag("cart");
    return { success: true };
  } catch (error) {
    // A 401 redirects to logout; don't report it as a failed request.
    unstable_rethrow(error);

    // Already gone, e.g. removed in another tab: show the current cart.
    if (error instanceof HttpError && error.status === 404) {
      updateTag("cart-count");
      updateTag("cart");
      return { success: true };
    }

    console.error("Error removing from cart:", error);
    return { success: false };
  }
}

// Update Product Quantity in Cart
type UpdateCartQuantityResponse =
  | { success: true }
  | { success: false; message?: string };

export async function updateCartQuantityAction(
  itemId: number,
  quantity: number,
): Promise<UpdateCartQuantityResponse> {
  try {
    await http.patch(`/api/v1/cart/items/${itemId}`, {
      qty: quantity,
    });
    updateTag("cart-count");
    updateTag("cart");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error updating cart quantity:", error);

    // The item was removed elsewhere: show the current cart.
    if (error instanceof HttpError && error.status === 404) {
      updateTag("cart-count");
      updateTag("cart");
    }

    if (error instanceof ValidationError) {
      return {
        success: false,
        // Without a reason the caller shows its own translated message.
        message: Object.values(error.errors).flat().join(", ") || undefined,
      };
    }
    return { success: false };
  }
}

// Order Checkout
type CheckoutOrderResponse =
  | { success: false; message?: string }
  | { success: true; orderId: number };

export async function checkoutOrderAction(formData: {
  [key: string]: string;
}): Promise<CheckoutOrderResponse> {
  try {
    const { data } = await http.post<{ data: { order: OrderItem } }>(
      `/api/v1/orders`,
      formData,
    );

    updateTag("cart-count");
    updateTag("cart");
    updateTag("orders");
    return { success: true, orderId: data.data.order.id };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error checking out order:", error);
    if (error instanceof ValidationError) {
      return {
        success: false,
        message: Object.values(error.errors).flat().join(", ") || undefined,
      };
    }
    return { success: false };
  }
}

// Complete Payment
type CompletePaymentResponse =
  | { success: false }
  | { success: true; paymentUrl: string };

export async function completePaymentAction(
  orderId: number,
): Promise<CompletePaymentResponse> {
  try {
    const { data } = await http.post<{
      data: { payment_url: string };
    }>(`/api/v1/orders/${orderId}/pay`);

    updateTag("orders");

    if (!data.data.payment_url) return { success: false };

    return { success: true, paymentUrl: data.data.payment_url };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error completing payment:", error);
    return { success: false };
  }
}

// Verify Payment
type VerifyPaymentResponse = { success: boolean };

export async function verifyPaymentAction(
  orderId: string,
): Promise<VerifyPaymentResponse> {
  try {
    await http.post(`/api/v1/orders/${orderId}/payment/verify`);
    return { success: true };
  } catch (error) {
    console.error("Error verifying payment:", error);
    return { success: false };
  }
}

// Validate Coupon Code
type ValidateCouponCodeResponse =
  | { success: true; coupon: Coupon }
  | {
      success: false;
      errors?: Partial<Record<keyof CouponFormValues, string>>;
    };

export async function validateCouponCodeAction(
  code: string,
): Promise<ValidateCouponCodeResponse> {
  try {
    const { data } = await http.post<{
      data: { coupon: Coupon };
    }>(`/api/v1/coupons/validate`, { code });

    return {
      success: true,
      coupon: data.data.coupon,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error validating coupon code:", error);
    if (error instanceof ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(error.errors).map(([field, messages]) => [
          field,
          messages[0] ?? "Invalid value",
        ]),
      ) as Partial<Record<keyof CouponFormValues, string>>;
      return { success: false, errors };
    }

    return { success: false };
  }
}
