"use client";

import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Link } from "@/i18n/navigation";
import { Truck, Store } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/providers/cart-provider";
import { PickupLocation } from "@/types/products";
import { Address, Country } from "@/types/account";
import NoDataFounded from "../reusable/no-data-founded";
import AddresssPreview from "./complete-order/address-preview";
import OrderFinalDetails from "./complete-order/order-final-details";
import PickupLocationsPreview from "./complete-order/pickup-location-preview";

const formatMoney = (value: number) => value.toFixed(2);

export type RejectedCoupon = {
  code: string;
  checked: boolean;
  reason?: string;
};

export default function CompleteOrder({
  addresses,
  countries,
  pickupLocations,
  coupon: validatedCoupon,
  rejectedCoupon: refusedCoupon,
}: {
  addresses: Address[];
  countries: Country[];
  pickupLocations: PickupLocation[];
  // Priced by the API for this cart; never taken from the URL.
  coupon: { code: string; discount: number } | null;
  rejectedCoupon: RejectedCoupon | null;
}) {
  const cart = useCart();
  const locale = useLocale();
  const t = useTranslations("Shop");
  // The cart is emptied as soon as the order is created, while this page is
  // still showing (waiting for the payment redirect). Keep what was ordered
  // so the summary doesn't collapse to zero in that window.
  // The coupon is frozen with it: once the cart is empty the page re-renders
  // and the code would no longer validate.
  const latest = {
    items: cart.items,
    summary: cart.summary,
    coupon: validatedCoupon,
    rejectedCoupon: refusedCoupon,
  };
  const [shown, setShown] = useState(latest);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Until then, follow the cart: it can change in another tab, and the order
  // is made from the cart as it is, not as this page first saw it.
  if (
    !orderPlaced &&
    latest.items.length > 0 &&
    (latest.items !== shown.items ||
      latest.summary !== shown.summary ||
      latest.coupon !== shown.coupon ||
      latest.rejectedCoupon !== shown.rejectedCoupon)
  ) {
    setShown(latest);
  }

  const { items, summary, coupon, rejectedCoupon } = shown;
  const [notes, setNotes] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">(
    "delivery",
  );
  const [selectedAddressId, setSelectedAddress] = useState<string | undefined>(
    undefined,
  );
  const [selectedPickupLocationId, setSelectedPickupLocation] = useState<
    string | null
  >(null);

  // An address added from this page is the one the customer wants to use.
  const [knownAddresses, setKnownAddresses] = useState(addresses);
  if (addresses !== knownAddresses) {
    const added = addresses.find(
      (address) => !knownAddresses.some((known) => known.id === address.id),
    );

    setKnownAddresses(addresses);
    if (added) setSelectedAddress(added.id.toString());
  }

  // Nothing (valid) selected yet: the default address, else the first one.
  const selectedAddress = (
    addresses.find((a) => a.id.toString() === selectedAddressId) ??
    addresses.find((a) => a.is_default) ??
    addresses[0]
  )?.id.toString();
  const selectedPickupLocation = (
    pickupLocations.find((p) => p.id.toString() === selectedPickupLocationId) ??
    pickupLocations[0]
  )?.id.toString();

  // Delivery fee calculation based on selected address and delivery method
  // If the delivery method is "pickup", the delivery fee is 0. Otherwise,
  // it finds the selected address and retrieves its delivery fee.
  const deliveryFee = useMemo(() => {
    if (deliveryMethod === "pickup") return 0;

    const selectedAddressObj = addresses.find(
      (a) => a.id.toString() === selectedAddress,
    );

    return Number(selectedAddressObj?.city?.delivery_fee) || 0;
  }, [addresses, deliveryMethod, selectedAddress]);

  const total = summary ? +summary.total : 0;
  // The API already caps the discount; clamp anyway so the total can't go negative.
  const discount = coupon ? Math.min(Math.max(coupon.discount, 0), total) : 0;

  // Final total calculation
  // The final total is calculated by subtracting the discount from the total and adding the delivery fee.
  // This ensures that the user sees the correct amount they need to pay based on their selections.
  const finalTotal = total - discount + deliveryFee;

  // Show Button Or Not
  // The button to continue to payment is shown only if the delivery method is "pickup" and a pickup location is selected,
  // or if the delivery method is "delivery" and an address is selected.
  // This ensures that the user has made a valid selection before proceeding to payment.
  const showButton = useMemo(() => {
    return Boolean(
      (deliveryMethod === "pickup" && selectedPickupLocation) ||
      (deliveryMethod === "delivery" && selectedAddress),
    );
  }, [deliveryMethod, selectedAddress, selectedPickupLocation]);

  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <NoDataFounded label={t("EmptyCartState")} />
        <Button asChild className="h-11 rounded-full px-7">
          <Link href="/shop">{t("Title")}</Link>
        </Button>
      </div>
    );
  }

  const methodClassName =
    "bg-white flex-1 border-2 border-border rounded-lg h-30 flex flex-col md:flex-row gap-2 items-center justify-center cursor-pointer outline-none transition-colors motion-reduce:transition-none focus-visible:ring-3 focus-visible:ring-ring/50";

  return (
    <>
      <h1
        id="delivery-method-heading"
        className={cn("mb-6 font-semibold text-xl md:text-3xl", {
          "font-heading": locale === "en",
        })}
      >
        {t("HowToReceiveOrder")}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-10">
        {/* Once the order exists its details are final: only paying is left. */}
        <fieldset disabled={orderPlaced} className="min-w-0">
          <div
            role="group"
            aria-labelledby="delivery-method-heading"
            className="flex items-center gap-4"
          >
            <button
              type="button"
              aria-pressed={deliveryMethod === "delivery"}
              onClick={() => setDeliveryMethod("delivery")}
              className={cn(
                methodClassName,
                deliveryMethod === "delivery" && "border-primary bg-primary/10",
              )}
            >
              <Truck
                className={deliveryMethod === "delivery" ? "text-primary" : ""}
              />
              <span className="block text-center">
                <span className="block font-semibold">{t("Delivery")}</span>
                {deliveryFee ? (
                  <span className="block text-sm text-primary mt-1">
                    {t("AED")} {formatMoney(deliveryFee)}
                  </span>
                ) : null}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={deliveryMethod === "pickup"}
              onClick={() => setDeliveryMethod("pickup")}
              className={cn(
                methodClassName,
                deliveryMethod === "pickup" && "border-primary bg-primary/10",
              )}
            >
              <Store
                className={deliveryMethod === "pickup" ? "text-primary" : ""}
              />
              <span className="block text-center">
                <span className="block font-semibold">{t("Pickup")}</span>
                <span className="block text-sm text-primary mt-1">
                  {t("Free")}
                </span>
              </span>
            </button>
          </div>

          <div className="mt-6 space-y-6">
            {deliveryMethod === "delivery" && (
              <AddresssPreview
                countries={countries}
                addresses={addresses}
                selectedAddress={selectedAddress ?? ""}
                setSelectedAddress={setSelectedAddress}
              />
            )}

            {deliveryMethod === "pickup" && (
              <PickupLocationsPreview
                pickupLocations={pickupLocations}
                selectedPickupLocation={selectedPickupLocation ?? null}
                setSelectedPickupLocation={setSelectedPickupLocation}
              />
            )}

            <div>
              <label
                htmlFor="order-notes"
                className="block mb-2 text-foreground font-semibold"
              >
                {t("OrderNotes")}
              </label>
              <Textarea
                id="order-notes"
                className="bg-white h-40"
                placeholder={t("OrderNotesPlaceholder")}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        </fieldset>

        <OrderFinalDetails
          items={items}
          total={formatMoney(total)}
          discount={discount ? formatMoney(discount) : null}
          deliveryFee={formatMoney(deliveryFee)}
          finalTotal={formatMoney(finalTotal)}
          deliveryMethod={deliveryMethod}
          showButton={showButton}
          couponCode={coupon?.code ?? null}
          rejectedCoupon={rejectedCoupon}
          addressId={selectedAddress ?? null}
          pickupLocationId={selectedPickupLocation ?? null}
          onOrderPlaced={() => setOrderPlaced(true)}
          note={notes}
        />
      </div>
    </>
  );
}
