import type { MetadataRoute } from "next";
import { db } from "@/prisma/db";
import { SITE_URL } from "@/lib/seo";

/**
 * Public, indexable static routes. Transactional, account and search pages
 * are intentionally omitted (and disallowed in `robots.ts`).
 */
const STATIC_ROUTES: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/airport-vip", priority: 0.9, changeFrequency: "weekly" },
  { path: "/vip-service", priority: 0.9, changeFrequency: "weekly" },
  { path: "/evoa", priority: 0.9, changeFrequency: "weekly" },
  { path: "/transport", priority: 0.9, changeFrequency: "weekly" },
  { path: "/transport/armada", priority: 0.7, changeFrequency: "weekly" },
  { path: "/tour-package", priority: 0.9, changeFrequency: "weekly" },
  { path: "/tour-package/paket", priority: 0.7, changeFrequency: "weekly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

/**
 * Every active, bookable product as its own indexable URL
 * (`/{line}/{product}`). A database problem simply drops these entries —
 * the static routes stay in the sitemap.
 */
async function productRoutes(): Promise<MetadataRoute.Sitemap> {
  try {
    const lines = await db.orm.public.ServiceLine
      .select("id", "slug")
      .where((f) => f.active.eq(true))
      .all();
    const lineSlug = new Map(lines.map((line) => [line.id, line.slug]));
    if (lineSlug.size === 0) return [];

    const products = await db.orm.public.Product
      .select("slug", "lineId", "updatedAt")
      .where((f) => f.active.eq(true))
      .where((f) => f.isAddOn.eq(false))
      .all();

    return products.flatMap((product) => {
      const line = lineSlug.get(product.lineId);
      if (!line) return [];
      return [
        {
          url: `${SITE_URL}/${line}/${product.slug}`,
          lastModified: product.updatedAt,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        },
      ];
    });
  } catch (error) {
    console.error("[sitemap] could not load products", error);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path === "/" ? "" : route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  return [...staticRoutes, ...(await productRoutes())];
}
