import CompleteOrder from "@/components/shop/complete-order";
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

  // Only the code travels in the URL. Every amount comes from the API, which
  // prices the code against the user's current cart, so editing the URL (or
  // opening a stale link after the coupon expired) can't change what is shown.
  let coupon: { code: string; discount: number } | null = null;
  let couponRejected = false;

  if (requestedCode) {
    // The action handles its own failures and resolves to `success: false`.
    const result = await validateCouponCodeAction(requestedCode);
    const discount = result.success ? Number(result.coupon.discount) : NaN;

    if (result.success && Number.isFinite(discount)) {
      coupon = {
        code: result.coupon.code ?? requestedCode,
        discount,
      };
    } else {
      couponRejected = true;
    }
  }

  return (
    <main>
      <div className="container max-w-7xl py-14 min-h-[50vh]">
        <CompleteOrder
          coupon={coupon}
          rejectedCouponCode={couponRejected ? requestedCode : null}
        />
      </div>
    </main>
  );
}
