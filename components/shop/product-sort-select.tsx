"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useTranslations } from "next-intl";
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";

const SORTS = [
  "newest",
  "best_selling",
  "price_asc",
  "price_desc",
  "rating",
] as const;

export default function ProductSortSelect() {
  const t = useTranslations("Shop");
  const [query, setQuery] = useQueryStates(
    {
      sort: parseAsStringLiteral(SORTS),
      page: parseAsString,
    },
    { history: "push", scroll: false, shallow: false },
  );

  const sort = query.sort ?? "";

  return (
    <Select
      value={sort}
      onValueChange={(value) => {
        void setQuery({
          sort: SORTS.find((item) => item === value) ?? null,
          page: "1",
        });
      }}
    >
      <SelectTrigger
        aria-label={t("SortBy")}
        className="w-full max-w-48 border-border text-sm font-semibold py-5"
      >
        <SelectValue placeholder={t("Featured")} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="newest">{t("Newest")}</SelectItem>
          <SelectItem value="best_selling">{t("BestSelling")}</SelectItem>
          <SelectItem value="price_asc">{t("PriceLowToHigh")}</SelectItem>
          <SelectItem value="price_desc">{t("PriceHighToLow")}</SelectItem>
          <SelectItem value="rating">{t("TopRated")}</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
