import { useTranslations } from "next-intl";
import { Separator } from "@/components/ui/separator";
import GoBackBtn from "@/components/shop/go-back-btn";
import WishlistSkeleton from "@/components/shop/wishlist-skeleton";

export default function WishlistLoading() {
  const t = useTranslations("Shop");

  return (
    <div className="py-10" aria-busy="true">
      <div className="container max-w-7xl">
        <GoBackBtn />

        <h1 className="text-4xl mt-4 font-playfair font-bold text-foreground">
          {t("WishList")}
        </h1>
      </div>

      <Separator className="my-8 bg-border" />

      <div className="container max-w-7xl">
        <WishlistSkeleton />
      </div>
    </div>
  );
}
