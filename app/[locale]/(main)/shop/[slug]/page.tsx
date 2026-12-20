import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import { cache } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { http, HttpError } from "@/lib/http";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { getSettings } from "@/lib/common-requestes";
import ProductInfo from "@/components/shop/product-info";
import ProductImages from "@/components/shop/product-images";
import ProductAddOns from "@/components/shop/product-add-ons";
import SimilarProducts from "@/components/shop/similar-products";
import ProductVariants from "@/components/shop/product-variants";
import { ProductDetails as ProductDetailsType } from "@/types/products";

type Params = { slug: string };
type SearchParams = { addOnsPage: string; reviewPage: string };

// Shared by the metadata and the page, so the product is requested once.
const getProduct = cache(async (slug: string) => {
  const { data, ok } = await http
    .get<{
      data: {
        product: ProductDetailsType;
      };
    }>(`/api/v1/products/${slug}`)
    .catch((error: unknown) => {
      // An unknown slug is a 404, not a server error.
      if (error instanceof HttpError && error.status === 404) notFound();
      throw error;
    });

  if (!ok) {
    throw new Error("Failed to fetch product details");
  }

  return data.data.product;
});

// Generate metadata for the product page based on the product slug
export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;

  const product = await getProduct(slug);

  return {
    title: product?.name,
    description: product?.description,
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

  const [product, appSettings] = await Promise.all([
    getProduct(slug),
    getSettings(),
  ]);

  const { images, similar } = product;

  return (
    <main className="container max-w-7xl pb-20 pt-15">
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
          <BreadcrumbItem>
            <Link href={`/shop?category=${product.category.slug}`}>
              {product.category.name}
            </Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <ProductImages productImages={images} />
        <ProductVariants productDetails={product} token={token} />
        {appSettings.showAddition && (
          <ProductAddOns currentAddOnsPage={addOnsPage} />
        )}
        <ProductInfo product={product} reviewCurrentPage={reviewPage} />
        <SimilarProducts products={similar} />
      </div>
    </main>
  );
}
