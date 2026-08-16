import type { MetadataRoute } from "next";
import { Api_url } from "@/Services/api";
import { absoluteUrl } from "@/lib/site";

type ListItem = { _id?: string; id?: string; updatedAt?: string };

async function fetchIds(endpoint: string): Promise<ListItem[]> {
  try {
    const response = await fetch(`${Api_url}/${endpoint}?limit=50`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.data) ? data.data : [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, brands] = await Promise.all([
    fetchIds("products"),
    fetchIds("categories"),
    fetchIds("brands"),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/products",
    "/categories",
    "/brands",
    "/search",
  ].map((path) => ({
    url: absoluteUrl(path || "/"),
    lastModified: new Date(),
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((item) => {
    const id = item.id || item._id;
    return {
      url: absoluteUrl(`/products/${id}`),
      lastModified: item.updatedAt ? new Date(item.updatedAt) : new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    };
  });

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((item) => {
    const id = item._id || item.id;
    return {
      url: absoluteUrl(`/categories/${id}`),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    };
  });

  const brandRoutes: MetadataRoute.Sitemap = brands.map((item) => {
    const id = item._id || item.id;
    return {
      url: absoluteUrl(`/brands/${id}`),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    };
  });

  return [...staticRoutes, ...productRoutes, ...categoryRoutes, ...brandRoutes];
}
