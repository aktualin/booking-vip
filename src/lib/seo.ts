import type { Metadata } from "next";

/**
 * Central SEO identity.
 *
 * Everything canonical (metadataBase, sitemap, robots, Open Graph) reads from
 * here so there is a single source of truth for the production origin and the
 * brand copy. The origin is configured per environment — never hardcoded.
 *
 * Resolution order: `NEXT_PUBLIC_SITE_URL` → `NEXT_PUBLIC_CANONICAL_URL` →
 * `NEXT_PUBLIC_APP_URL` → `http://localhost:3000` (local fallback only).
 */

/** Accept `domain.tld`, `https://domain.tld`, and strip a trailing slash. */
function normaliseOrigin(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return withScheme.replace(/\/+$/, "");
}

const configured =
  normaliseOrigin(process.env["NEXT_PUBLIC_SITE_URL"]) ||
  normaliseOrigin(process.env["NEXT_PUBLIC_CANONICAL_URL"]) ||
  normaliseOrigin(process.env["NEXT_PUBLIC_APP_URL"]);

/** Canonical origin of the current deployment, without a trailing slash. */
export const SITE_URL = configured || "http://localhost:3000";

/** Public brand name used in titles, schema and share cards. */
export const SITE_NAME = "Bali VIP Fasttrack";

/** Short one-liner used in the title and social cards. */
export const SITE_TAGLINE = "Fast Track Bandara Bali, e-VOA & Transport VIP";

/** Full meta description (~160 characters). */
export const SITE_DESCRIPTION =
  "Layanan Fast Track Bandara Bali (Ngurah Rai/DPS), Meet & Greet, pengurusan e-VOA Indonesia, sewa mobil dengan supir, dan paket tour Bali. Pesan online, harga transparan, dukungan 24/7.";

/** Default keywords for the whole site (ID + EN intent). */
export const SITE_KEYWORDS = [
  "fast track bandara bali",
  "fast track ngurah rai",
  "fast track bandara internasional bali",
  "airport fast track bali",
  "meet and greet bandara bali",
  "vip airport service bali",
  "jasa fast track bandara",
  "bali vip fasttrack",
  "evoa indonesia",
  "e-voa bali",
  "visa on arrival bali",
  "pengajuan visa online indonesia",
  "sewa mobil bali",
  "sewa mobil dengan supir bali",
  "private transfer bali",
  "airport transfer bali",
  "paket tour bali",
  "tour bali",
];

/** Google Tag Manager container that injects analytics on every page. */
export const GTM_ID = "GTM-M8W85F36";

/** Optional Search Console / Bing verification tokens (from the environment). */
export const GOOGLE_SITE_VERIFICATION =
  process.env["NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION"]?.trim() || null;
export const BING_SITE_VERIFICATION =
  process.env["NEXT_PUBLIC_BING_SITE_VERIFICATION"]?.trim() || null;

/** Build an absolute URL on the canonical origin. */
export function absoluteUrl(path = "/"): string {
  return new URL(path, `${SITE_URL}/`).toString();
}

/**
 * Shared Open Graph / Twitter metadata. Pass the page title and description;
 * the canonical URL is resolved automatically by Next from `metadataBase`.
 */
export function socialMetadata(input: {
  title: string;
  description: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      locale: "id_ID",
      alternateLocale: ["en_US"],
      url: "/",
      siteName: SITE_NAME,
      title: input.title,
      description: input.description,
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
    },
  };
}

/** The default page title (used for the document title and share cards). */
export const DEFAULT_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;

/** A `BreadcrumbList` schema from `{ name, path }` items (home is prepended). */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Home", path: "/" },
      ...items,
    ].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.path, `${SITE_URL}/`).toString(),
    })),
  };
}

/** A `Service` schema for one of the bookable service lines. */
export function serviceSchema(input: {
  name: string;
  description: string;
  path: string;
  areaServed?: string;
}) {
  const url = new URL(input.path, `${SITE_URL}/`).toString();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    description: input.description,
    url,
    serviceType: input.name,
    areaServed: {
      "@type": "Country",
      name: input.areaServed ?? "Indonesia",
    },
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
    },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
  };
}

/**
 * Per-page metadata with a canonical path and matching share cards, so every
 * route gets its own title/description instead of inheriting the root one.
 */
export function pageMetadata(input: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const shareTitle = `${input.title} · ${SITE_NAME}`;

  return {
    title: input.title,
    description: input.description,
    ...(input.keywords ? { keywords: input.keywords } : {}),
    ...(input.path ? { alternates: { canonical: input.path } } : {}),
    openGraph: {
      type: "website",
      locale: "id_ID",
      ...(input.path ? { url: input.path } : {}),
      siteName: SITE_NAME,
      title: shareTitle,
      description: input.description,
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: input.description,
    },
    ...(input.noIndex
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}
