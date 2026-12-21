"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

/** Props Next.js passes to every `error.tsx`. */
export type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry: () => void;
};

type RouteErrorProps = ErrorPageProps & {
  title: string;
  description: string;
  /** Where to go when retrying does not help. */
  action?: { href: string; label: string };
  /**
   * - `page`: whole page, renders its own <main>.
   * - `section`: whole page inside a layout that already renders <main>.
   * - `card`: content area only, e.g. next to the account sidebar.
   */
  variant?: "page" | "section" | "card";
};

// Shared look and behaviour of the `error.tsx` files. Each route passes its own
// text and way out.
export default function RouteError({
  error,
  reset,
  unstable_retry,
  title,
  description,
  action,
  variant = "page",
}: RouteErrorProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("Common");
  const previousUrlRef = useRef<string | null>(null);

  const currentUrlSignature = `${pathname}?${searchParams.toString()}`;
  const isCard = variant === "card";
  const Wrapper = variant === "page" ? "main" : "div";

  useEffect(() => {
    console.error(error);
  }, [error]);

  // Next.js clears the error when the path changes, but not when only the
  // query does (e.g. another filter or page of the same list).
  useEffect(() => {
    if (previousUrlRef.current === null) {
      previousUrlRef.current = currentUrlSignature;

      return;
    }

    if (previousUrlRef.current !== currentUrlSignature) {
      previousUrlRef.current = currentUrlSignature;
      reset();
    }
  }, [currentUrlSignature, reset]);

  return (
    <Wrapper
      className={cn(
        !isCard &&
          "container flex min-h-[70vh] max-w-7xl items-center justify-center px-5 py-16",
      )}
    >
      <div
        role="alert"
        className={cn(
          "w-full bg-background px-6 py-12 text-center sm:px-10",
          isCard
            ? "rounded-xl shadow-sm"
            : "max-w-xl rounded-3xl shadow-[0_0_30px_0_rgba(202,132,156,0.2)]",
        )}
      >
        <div className="mx-auto mb-7 flex size-20 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle
            className="size-9 text-destructive"
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>

        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          {title}
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
          {description}
        </p>

        {error.digest && (
          <p dir="ltr" className="mt-4 text-xs text-muted-foreground">
            Error ID: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            type="button"
            // `reset` only re-renders; the failed server data has to be
            // re-fetched for "Try Again" to be able to recover.
            onClick={() => unstable_retry()}
            className="h-11 rounded-full px-7"
          >
            <RefreshCcw className="me-2 size-4" />
            {t("TryAgain")}
          </Button>

          {action && (
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-full px-7"
            >
              <Link href={action.href} prefetch={false}>
                {action.label}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </Wrapper>
  );
}
