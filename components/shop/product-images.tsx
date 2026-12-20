"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ApiImage from "@/components/reusable/api-image";
import { Button } from "@/components/ui/button";
import { ProductDetails } from "@/types/products";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export default function ProductImages({
  productImages,
  productName,
}: {
  productImages: ProductDetails["images"];
  productName: string;
}) {
  const t = useTranslations("Shop");
  const initialImageIndex = productImages.findIndex(
    (image) => image.is_primary,
  );
  const [activeImageIndex, setActiveImageIndex] = useState(
    initialImageIndex >= 0 ? initialImageIndex : 0,
  );
  const [isCarouselOpen, setIsCarouselOpen] = useState(false);

  const showPreviousImage = () => {
    setActiveImageIndex((currentIndex) =>
      currentIndex === 0 ? productImages.length - 1 : currentIndex - 1,
    );
  };

  const showNextImage = () => {
    setActiveImageIndex((currentIndex) =>
      currentIndex === productImages.length - 1 ? 0 : currentIndex + 1,
    );
  };

  const openCarousel = (index: number) => {
    setActiveImageIndex(index);
    setIsCarouselOpen(true);
  };

  return (
    <>
      <div className="grid grid-cols-4 gap-4">
        <div className="space-y-4">
          {productImages.slice(0, 4).map((image, index) => (
            <div
              className="relative rounded-xl overflow-hidden cursor-pointer"
              key={image.id}
            >
              <ApiImage
                src={image.url}
                alt=""
                width={500}
                height={500}
                sizes="(min-width: 768px) 12vw, 25vw"
                className="aspect-square w-full object-cover"
              />

              {productImages.length > 4 && index === 3 ? (
                <button
                  type="button"
                  aria-label={t("ImageGallery")}
                  className="absolute inset-0 grid cursor-pointer place-content-center bg-black/40 text-2xl text-white"
                  onClick={() => openCarousel(4)}
                >
                  + {productImages.length - 4}
                </button>
              ) : (
                <button
                  type="button"
                  aria-label={t("ViewImage", { number: index + 1 })}
                  aria-pressed={activeImageIndex === index}
                  className="absolute inset-0 cursor-pointer rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                  onClick={() => setActiveImageIndex(index)}
                />
              )}
            </div>
          ))}
        </div>
        <div className="col-span-3 relative group overflow-hidden">
          {productImages[activeImageIndex] && (
            <ApiImage
              key={productImages[activeImageIndex].id}
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 768px) 36vw, 75vw"
              src={productImages[activeImageIndex].url}
              alt={productImages[activeImageIndex].alt || productName}
              width={500}
              height={500}
              className="aspect-square w-full object-cover rounded-xl"
            />
          )}
        </div>
      </div>

      <Dialog open={isCarouselOpen} onOpenChange={setIsCarouselOpen}>
        <DialogContent
          className="max-w-5xl border-0 bg-transparent p-0 shadow-none"
          showCloseButton={false}
          aria-describedby={undefined}
        >
          <DialogTitle className="sr-only">{t("ImageGallery")}</DialogTitle>

          <div className="relative overflow-hidden rounded-xl bg-black p-4 sm:p-6">
            {productImages[activeImageIndex] && (
              <ApiImage
                key={productImages[activeImageIndex].id}
                src={productImages[activeImageIndex].url}
                alt={productImages[activeImageIndex].alt || productName}
                width={1200}
                height={1200}
                className="mx-auto max-h-[75vh] w-auto rounded-lg object-contain"
              />
            )}

            {productImages.length > 1 && (
              <>
                <Button
                  type="button"
                  size="icon-sm"
                  aria-label={t("PreviousImage")}
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full"
                  onClick={showPreviousImage}
                >
                  <ChevronLeft />
                </Button>

                <Button
                  type="button"
                  size="icon-sm"
                  aria-label={t("NextImage")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full"
                  onClick={showNextImage}
                >
                  <ChevronRight />
                </Button>
              </>
            )}

            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {productImages.map((image, index) => (
                <button
                  type="button"
                  key={image.id}
                  aria-label={t("ViewImage", { number: index + 1 })}
                  className={`overflow-hidden rounded-lg border-2 ${
                    activeImageIndex === index
                      ? "border-white"
                      : "border-transparent opacity-70"
                  }`}
                  onClick={() => setActiveImageIndex(index)}
                >
                  <ApiImage
                    src={image.url}
                    alt={image.alt || productName}
                    width={96}
                    height={96}
                    className="size-20 object-cover sm:size-24"
                  />
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
