"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useSubscribeForm } from "@/hooks/use-subscribe-form";
import { Spinner } from "@/components/ui/spinner";

export default function SubscribeForm() {
  const t = useTranslations("AppFooter");

  const { register, onSubmit, errors, isSubmitting } = useSubscribeForm();

  return (
    <form onSubmit={onSubmit}>
      <div className="flex w-full max-w-sm overflow-hidden rounded-full border border-primary/30 bg-primary/10">
        <Input
          type="email"
          autoComplete="email"
          aria-label={t("EmailAria")}
          placeholder={t("EmailPlaceholder")}
          className="h-11 flex-1 border-0 bg-transparent px-5 text-[#e6dcd2] placeholder:text-[#e6dcd2]/60 focus-visible:ring-0"
          {...register("email")}
        />

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 rounded-full bg-primary text-foreground px-6"
        >
          {isSubmitting && <Spinner />} {t("Subscribe")}
        </Button>
      </div>
      <FieldError errors={[errors.email]} />
    </form>
  );
}
