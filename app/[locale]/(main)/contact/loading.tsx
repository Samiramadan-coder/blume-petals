import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

export default function ContactLoading() {
  const t = useTranslations("Contact");

  return (
    <main
      className="container max-w-7xl py-20 min-h-screen"
      aria-busy="true"
    >
      <h1 className="text-3xl font-bold ltr:font-heading">{t("Title")}</h1>

      <p className="mt-4 text-base text-muted-foreground">
        {t("ContactDescription")}
      </p>

      <Skeleton className="mt-8 h-120 w-full rounded-lg" />

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-19 w-full rounded-2xl" />
        ))}
      </div>
    </main>
  );
}
