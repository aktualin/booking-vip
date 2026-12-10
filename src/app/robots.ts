import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * Crawler rules for the public site.
 *
 * The transactional and account areas are private: they must never appear in
 * search results, so they are disallowed and excluded from the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/account",
          "/api",
          "/booking",
          "/my-booking",
          "/pay",
          "/payment",
          "/invoice",
          "/voucher",
          "/login",
          "/register",
          "/verify-email",
          "/search",
          "/tour-package/search",
          "/tour-package/booking",
          "/transport/booking",
          "/evoa/apply",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
