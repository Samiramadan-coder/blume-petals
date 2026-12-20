import { cache } from "react";
import { getPublic } from "@/lib/public-api";
import { AppSettings, Category, Occasion } from "@/types/landing";
import type { Flower } from "@/types/products";
import type {
  AboutPageSections,
  HomePageSections,
  SiteStats,
} from "@/types/home-page";

// Fetch categories and app settings from the API with caching.
export const getCategories = cache(async () => {
  const { data, ok } = await getPublic<{
    data: { items: Category[] };
  }>("/api/v1/categories");

  if (!ok) {
    throw new Error("Failed to fetch categories");
  }

  return data.data.items;
});

// Fetch app settings from the API with caching.
export const getSettings = cache(async () => {
  const { data, ok } = await getPublic<{
    data: AppSettings;
  }>("/api/v1/settings", { revalidate: 300 });

  if (!ok) {
    throw new Error("Failed to fetch settings");
  }

  return data.data;
});

// Fetch occasions from the API with caching.
export const getOccasions = cache(async () => {
  const { data, ok } = await getPublic<{
    data: { items: Occasion[] };
  }>("/api/v1/occasions");

  if (!ok) {
    throw new Error("Failed to fetch occasions");
  }

  return data.data.items;
});

// Fetch Home Sections from the API with caching.
export const getHomeSections = cache(async () => {
  const { data, ok } = await getPublic<{
    data: { sections: HomePageSections };
  }>("/api/v1/pages/home", { revalidate: 300 });

  if (!ok) {
    throw new Error("Failed to fetch home sections");
  }

  return data.data.sections;
});

// Fetch the public store figures (bouquets designed, rating, ...) with caching.
export const getStats = cache(async () => {
  const { data } = await getPublic<{ data: SiteStats }>("/api/v1/stats", {
    revalidate: 300,
  });

  return data.data;
});

// How many different flowers the bouquet builder offers.
export const getBuilderFlowersCount = cache(async () => {
  const { data } = await getPublic<{ data: { items: Flower[] } }>(
    "/api/v1/builder/flowers",
    { revalidate: 300 },
  );

  return new Set(data.data.items.map((flower) => flower.product_id)).size;
});

// Fetch About Sections from the API with caching.
export const getAboutSections = cache(async () => {
  const { data, ok } = await getPublic<{
    data: { sections: AboutPageSections };
  }>("/api/v1/pages/about", { revalidate: 300 });

  if (!ok) {
    throw new Error("Failed to fetch about sections");
  }

  return data.data.sections;
});
