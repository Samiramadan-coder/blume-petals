import { http } from "@/lib/http";
import { optional } from "@/lib/optional";
import { getPublic } from "@/lib/public-api";
import { PickupLocation } from "@/types/products";
import { AddressesResponse, Country } from "@/types/account";
import CompleteOrder, {
  type RejectedCoupon,
} from "@/components/shop/complete-order";
import { validateCouponCodeAction } from "@/lib/shop-actions";

type SearchParams = {
  coupon_code?: string | string[];
};

export default async function CartOrderPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { coupon_code } = await searchParams;
  const requestedCode =
    (Array.isArray(coupon_code) ? coupon_code[0] : coupon_code)?.trim() ||
    null;

  // Countries are only for adding an address and pickup is an alternative to
  // delivery, so checkout still works when either one fails to load.
  const [addresses, countries, pickupLocations, couponResult] =
    await Promise.all([
      http.get<AddressesResponse>("/api/v1/addresses"),
      optional(
        getPublic<{ data: { items: Country[] } }>("/api/v1/countries"),
      ),
      optional(
        getPublic<{ data: { items: PickupLocation[] } }>(
          "/api/v1/pickup-locations",
        ),
      ),
      // The action handles its own failures and resolves to `success: false`.
      requestedCode ? validateCouponCodeAction(requestedCode) : null,
    ]);

  // Only the code travels in the URL. Every amount comes from the API, which
  // prices the code against the user's current cart, so editing the URL (or
  // opening a stale link after the coupon expired) can't change what is shown.
  let coupon: { code: string; discount: number } | null = null;
  let rejectedCoupon: RejectedCoupon | null = null;

  if (requestedCode && couponResult) {
    const discount = couponResult.success
      ? Number(couponResult.coupon.discount)
      : NaN;

    if (couponResult.success && Number.isFinite(discount)) {
      coupon = {
        code: couponResult.coupon.code ?? requestedCode,
        discount,
      };
    } else {
      const errors = couponResult.success ? undefined : couponResult.errors;

      rejectedCoupon = {
        code: requestedCode,
        // No field errors means the check itself failed (API down), which says
        // nothing about the coupon.
        checked: Boolean(errors),
        reason: Object.values(errors ?? {})[0],
      };
    }
  }

  return (
    <main>
      <div className="container max-w-7xl py-14 min-h-[50vh]">
        <CompleteOrder
          addresses={addresses.data.data.items}
          countries={countries?.data.data.items ?? []}
          pickupLocations={pickupLocations?.data.data.items ?? []}
          coupon={coupon}
          rejectedCoupon={rejectedCoupon}
        />
      </div>
    </main>
  );
}
