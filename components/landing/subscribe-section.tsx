"use client";

import { cn } from "@/lib/utils";
import CountUp from "react-countup";
import { Spinner } from "../ui/spinner";
import { FieldError } from "../ui/field";
import LandingTitle from "./landing-title";
import type { SiteStats } from "@/types/home-page";
import { useReducedMotion } from "motion/react";
import * as motion from "motion/react-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import LandingSubtitle from "./landing-subtitle";
import { useSubscribeForm } from "@/hooks/use-subscribe-form";
import { alternateX, reveal, stagger } from "@/lib/motion";
import { useLocale, useTranslations } from "next-intl";

export default function SubscribeSection({
  stats: statsData,
}: {
  stats: SiteStats | null;
}) {
  const locale = useLocale();
  const t = useTranslations("LandingSubscribeSection");
  const numberLocale = locale === "ar" ? "ar-EG" : "en-US";
  const reduceMotion = useReducedMotion();

  const { register, onSubmit, errors, isSubmitting } = useSubscribeForm();

  const stats = [
    {
      key: "BouquetsDesigned",
      end: statsData?.bouquets_designed ?? 0,
    },
    {
      key: "AverageRating",
      end: parseFloat(statsData?.average_rating ?? "0"),
      decimals: 1,
      suffix: "★",
    },
    {
      key: "EmiratesDelivered",
      end: statsData?.emirates_delivered ?? 0,
    },
    {
      key: "HappyCustomers",
      end: statsData?.happy_customers ?? 0,
    },
  ];

  return (
    <section>
      {statsData && (
        <div className="border-y border-[#d8cfc3] bg-border">
          <div className="container grid max-w-7xl gap-10 py-16 text-center sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item, index) => (
              <motion.div
                key={item.key}
                {...reveal({
                  x: alternateX(index),
                  delay: stagger(index),
                  amount: 0.35,
                })}
              >
                <div
                  className={cn(
                    "text-4xl font-bold text-foreground lg:text-5xl",
                    {
                      "font-heading": locale === "en",
                    },
                  )}
                >
                  <CountUp
                    end={item.end}
                    decimals={item.decimals ?? 0}
                    duration={reduceMotion ? 0.01 : 1.5}
                    separator=","
                    enableScrollSpy
                    scrollSpyOnce
                    formattingFn={(value) => {
                      const digits = new Intl.NumberFormat(numberLocale, {
                        minimumFractionDigits: item.decimals ?? 0,
                        maximumFractionDigits: item.decimals ?? 0,
                      }).format(value);

                      return `${digits}${item.suffix ?? ""}`;
                    }}
                  />
                </div>

                <p className="mt-4 text-sm text-foreground">
                  {t(`Stats.${item.key}`)}
                </p>

                <div className="mx-auto mt-4 h-px w-10 bg-foreground" />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-[#e6dcd2e0] backdrop-blur-xs">
        <div className="container max-w-7xl py-24 text-center">
          <LandingSubtitle className="mb-6">{t("Eyebrow")}</LandingSubtitle>

          <LandingTitle className="mb-6">{t("Title")}</LandingTitle>

          <motion.div {...reveal({ x: 10, amount: 0.3 })}>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-foreground">
              {t("Description")}
            </p>

            <motion.form
              {...reveal({ y: 8, delay: 0.06, amount: 0.5 })}
              onSubmit={onSubmit}
            >
              <div className="mx-auto mt-9 flex max-w-md overflow-hidden rounded-full bg-white">
                <Input
                  type="email"
                  autoComplete="email"
                  aria-label={t("EmailAria")}
                  placeholder={t("EmailPlaceholder")}
                  className="h-12 flex-1 border-0 bg-white px-6 text-foreground shadow-none focus-visible:ring-0"
                  {...register("email")}
                />

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-35 cursor-pointer rounded-full bg-secondary text-secondary-foreground hover:bg-secondary"
                >
                  {isSubmitting && <Spinner />} {t("PrimaryCta")}
                </Button>
              </div>
              <FieldError errors={[errors.email]} />
            </motion.form>

            <motion.p
              {...reveal({ delay: 0.12 })}
              className="mt-4 text-xs text-foreground"
            >
              {t("Disclaimer")}
            </motion.p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
