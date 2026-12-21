import Image from "next/image";
import { Suspense } from "react";
import { Badge } from "../ui/badge";
import { reveal } from "@/lib/motion";
import { optional } from "@/lib/optional";
import { getPublic } from "@/lib/public-api";
import { discountPercent } from "@/lib/utils";
import type { Product } from "@/types/products";
import { Countdown } from "./count-down";
import MainButton from "../ui/main-button";
import LandingTitle from "./landing-title";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";

async function Offers() {
  const [t, response] = await Promise.all([
    getTranslations("LandingTodayExclusiveOffers"),
    optional(
      getPublic<{ data: { items: Product[] } }>("/api/v1/products", {
        params: { is_on_sale: 1, made_to_order: 0, per_page: 50 },
      }),
    ),
  ]);

  // The highest discount among the products that are really on sale; with none,
  // the section is not shown.
  const percent = Math.max(
    0,
    ...(response?.data.data.items ?? []).flatMap((product) =>
      product.variants.map((variant) =>
        discountPercent(variant.price, variant.compare_at_price),
      ),
    ),
  );

  if (percent === 0) {
    return null;
  }

  function getTomorrowEndDate() {
    const date = new Date();

    date.setDate(date.getDate() + 1);
    date.setHours(23, 59, 59, 0);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}T23:59:59`;
  }

  return (
    <section className="relative isolate overflow-hidden bg-black">
      <Image
        src="/images/home/today-exclusive-offers/rose.webp"
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover object-center"
      />

      <div className="container max-w-7xl">
        <div className="flex flex-wrap items-center justify-center gap-10 py-20 md:justify-between">
          <motion.div {...reveal({ x: -10, amount: 0.25 })}>
            <Badge
              variant="ghost"
              className="mb-4 bg-[#ed8074] px-4 py-1.5 text-xs font-bold uppercase text-white"
            >
              {t("Badge", { percent })}
            </Badge>

            <LandingTitle className="ltr:max-w-105 text-white">
              {t("Title")}
            </LandingTitle>

            <p className="mb-6 max-w-85 text-sm text-white/70 md:text-base">
              {t("Description")}
            </p>

            <MainButton href="/shop?is_on_sale=1" label={t("PrimaryCta")} />
          </motion.div>

          <motion.div {...reveal({ x: 10, delay: 0.06, amount: 0.25 })}>
            <Countdown
              targetDate={getTomorrowEndDate()}
              labels={{
                eyebrow: t("Countdown.Eyebrow"),
                hours: t("Countdown.Hours"),
                minutes: t("Countdown.Minutes"),
                seconds: t("Countdown.Seconds"),
              }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default function TodayExclusiveOffers() {
  return (
    <Suspense fallback={<div className="min-h-110 bg-black" />}>
      <Offers />
    </Suspense>
  );
}
