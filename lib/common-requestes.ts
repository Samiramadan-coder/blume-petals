import { cache } from "react";
import { getPublic } from "@/lib/public-api";
import { AppSettings, Category, Occasion } from "@/types/landing";
import { AboutPageSections, HomePageSections } from "@/types/home-page";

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
