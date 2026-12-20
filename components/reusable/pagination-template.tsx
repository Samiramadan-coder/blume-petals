"use client";

import {
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationContent,
  PaginationEllipsis,
  PaginationPrevious,
} from "../ui/pagination";
import type { MouseEvent } from "react";
import { useQueryState } from "nuqs";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

function getVisiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", totalPages] as const;
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis-start",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ] as const;
  }

  return [
    1,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    totalPages,
  ] as const;
}

export default function PaginationTemplate({
  currentPage,
  totalPages,
  pageLabel = "page",
  scrollTargetId,
}: {
  currentPage: number;
  totalPages: number;
  pageLabel?: string;
  /** Element to bring back into view when the page changes. */
  scrollTargetId?: string;
}) {
  const [, setPage] = useQueryState(pageLabel, {
    history: "push",
    scroll: false,
    shallow: false,
  });

  const t = useTranslations("Common");
  const searchParams = useSearchParams();

  // A real address, so a page can be opened in a new tab and crawled.
  function pageHref(page: number) {
    const params = new URLSearchParams(searchParams);
    params.set(pageLabel, String(page));

    return `?${params}`;
  }

  function goToPage(event: MouseEvent, page: number) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();

    if (page < 1 || page > totalPages) return;

    void setPage(String(page));

    if (scrollTargetId) {
      document.getElementById(scrollTargetId)?.scrollIntoView();
    }
  }

  const visiblePages =
    currentPage && totalPages ? getVisiblePages(currentPage, totalPages) : [];

  return (
    <Pagination className="justify-end">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={pageHref(Math.max(currentPage - 1, 1))}
            text={t("Previous")}
            aria-label={t("Previous")}
            aria-disabled={currentPage <= 1 || undefined}
            tabIndex={currentPage <= 1 ? -1 : undefined}
            onClick={(event) => goToPage(event, currentPage - 1)}
            className={
              currentPage <= 1
                ? "pointer-events-none opacity-50"
                : "cursor-pointer"
            }
          />
        </PaginationItem>

        {visiblePages.map((item) =>
          typeof item === "number" ? (
            <PaginationItem key={item}>
              <PaginationLink
                href={pageHref(item)}
                isActive={item === currentPage}
                aria-label={`${item}`}
                onClick={(event) => goToPage(event, item)}
                className="cursor-pointer"
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationEllipsis />
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationNext
            href={pageHref(Math.min(currentPage + 1, totalPages))}
            text={t("Next")}
            aria-label={t("Next")}
            aria-disabled={currentPage >= totalPages || undefined}
            tabIndex={currentPage >= totalPages ? -1 : undefined}
            onClick={(event) => goToPage(event, currentPage + 1)}
            className={
              currentPage >= totalPages
                ? "pointer-events-none opacity-50"
                : "cursor-pointer"
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
