import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import { cache } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { http, HttpError } from "@/lib/http";
import { optional } from "@/lib/optional";
import { getPublic } from "@/lib/public-api";
import { htmlToText } from "@/lib/utils";
import { Link, getPathname } from "@/i18n/navigation";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";
import { getLocale, getTranslations } from "next-intl/server";
import { getSettings } from "@/lib/common-requestes";
import ProductInfo from "@/components/shop/product-info";
import ProductImages from "@/components/shop/product-images";
import ProductAddOns from "@/components/shop/product-add-ons";
import SimilarProducts from "@/components/shop/similar-products";
import ProductVariants from "@/components/shop/product-variants";
import { ProductDetails as ProductDetailsType } from "@/types/products";

type Params = { slug: string };
type SearchParams = {
  addOnsPage?: string | string[];
  reviewPage?: string | string[];
};

type ProductResponse = { data: { product: ProductDetailsType } };

const META_DESCRIPTION_LENGTH = 160;

/** A page number from the URL, or undefined when it is not one. */
function toPage(value?: string | string[]) {
  const page = Array.isArray(value) ? value[0] : value;

  return page && /^[1-9]\d{0,5}$/.test(page) ? page : undefined;
}

function truncate(text: string, length: number) {
  if (text.length <= length) return text;

  return `${text.slice(0, length).replace(/\s+\S*$/, "")}…`;
}

// Shared by the metadata and the page, so the product is requested once.
const getProduct = cache(async (slug: string) => {
  const path = `/api/v1/products/${slug}`;
  const isLoggedIn = Boolean((await cookies()).get("token")?.value);

  // Signed-in visitors need their own `is_fav`; for everyone else the product
  // is the same, so it is cached.
  const request = isLoggedIn
    ? http.get<ProductResponse>(path)
    : getPublic<ProductResponse>(path);

  const { data } = await request.catch((error: unknown) => {
    // An unknown slug is a 404, not a server error.
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  });

  return data.data.product;
});

function getPrimaryImage(product: ProductDetailsType) {
  return product.images.find((image) => image.is_primary) ?? product.images[0];
}

// Generate metadata for the product page based on the product slug
export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const t = await getTranslations("Shop");
  const product = await getProduct(slug);
  const image = getPrimaryImage(product);

  return buildPageMetadata({
    locale,
    pathname: `/shop/${product.slug}`,
    title: product.meta_title || product.name,
    description:
      product.meta_description ||
      truncate(htmlToText(product.description), META_DESCRIPTION_LENGTH) ||
      t("Description"),
    image: {
      url: image?.url ?? "/images/home/hero/bouquet-of-rose.webp",
      alt: image?.alt || product.name,
    },
  });
}

/** Product data for search engines (price, availability and rating). */
function buildStructuredData(product: ProductDetailsType, locale: string) {
  const url = new URL(
    getPathname({ locale, href: `/shop/${product.slug}` }),
    SITE_URL,
  ).toString();

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: htmlToText(product.description),
    image: product.images.map((image) => image.url),
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      url,
      sku: variant.sku,
      name: variant.size,
      price: variant.price,
      priceCurrency: "AED",
      availability: variant.in_stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    })),
    ...(product.rating_count > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating_avg,
        reviewCount: product.rating_count,
      },
    }),
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const { slug } = await params;
  const cookie = await cookies();
  const token = cookie.get("token")?.value;
  const { addOnsPage, reviewPage } = await searchParams;
  const t = await getTranslations("AppHeader");
  const locale = await getLocale();

  const [product, appSettings] = await Promise.all([
    getProduct(slug),
    // Only decides whether the add-ons are shown.
    optional(getSettings()),
  ]);

  const { images, similar } = product;

  return (
    <main className="container max-w-7xl pb-20 pt-15">
      <script
        type="application/ld+json"
        // "<" is escaped so that no text can close the script element.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildStructuredData(product, locale)).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />

      <Breadcrumb className="mb-8">
        <BreadcrumbList>
          <BreadcrumbItem>
            <Link href="/">{t("Home")}</Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <Link href="/shop">{t("Shop")}</Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          {product.category && (
            <>
              <BreadcrumbItem>
                <Link href={`/shop?category=${product.category.slug}`}>
                  {product.category.name}
                </Link>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          )}
          <BreadcrumbItem>
            <BreadcrumbPage>{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <ProductImages productImages={images} productName={product.name} />
        <ProductVariants productDetails={product} token={token} />
        {appSettings?.showAddition && (
          <ProductAddOns currentAddOnsPage={toPage(addOnsPage)} />
        )}
        <ProductInfo product={product} reviewCurrentPage={toPage(reviewPage)} />
        <SimilarProducts products={similar} />
      </div>
    </main>
  );
}
