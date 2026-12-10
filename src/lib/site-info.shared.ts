/**
 * Site identity — the parts that are safe to import in a client component.
 *
 * The database read/write lives in `site-settings.ts` (server-only, pulls the
 * Prisma client). Types, defaults and the pure formatting helpers live here
 * so the footer's client view can use them without bundling the database.
 */

export const SITE_INFO_SETTING_KEY = "site.info";

export type SiteInfoDTO = {
  /** The registered company name (nama PT). */
  companyName: string;
  /** The company address shown in the footer. */
  address: string;
  /** Instagram profile URL. */
  instagram: string;
  /** WhatsApp number or URL — normalised to a `wa.me` link when rendered. */
  whatsapp: string;
  /** Facebook page URL. */
  facebook: string;
  /** Public contact email shown in the footer. */
  email: string;
  /** Public call-center number shown in the footer. */
  phone: string;
  /** App Store listing URL — the badge is hidden when empty. */
  appStoreUrl: string;
  /** Google Play listing URL — the badge is hidden when empty. */
  playStoreUrl: string;
  /**
   * The copyright line. `{year}` is replaced with the current year and
   * `{company}` with the company name at render time.
   */
  copyrightText: string;
  /** Terms of Service content (HTML from the rich-text editor). */
  termsHtml: string;
  /** Privacy Policy content (HTML from the rich-text editor). */
  privacyHtml: string;
};

/** The configuration used when nothing has been saved yet. */
export const DEFAULT_SITE_INFO: SiteInfoDTO = {
  companyName: "PT BALI FAST TRIP",
  address: "",
  instagram: "",
  whatsapp: "",
  facebook: "",
  email: "",
  phone: "",
  appStoreUrl: "",
  playStoreUrl: "",
  copyrightText: "© {year} {company}. All rights reserved.",
  termsHtml: "",
  privacyHtml: "",
};

/**
 * Turn the stored WhatsApp value into a clickable link.
 *
 * Accepts a full URL (`https://wa.me/…`, `https://api.whatsapp.com/…`) or a
 * bare phone number — Indonesian leading zeros become the `62` country code.
 * Returns null when the value cannot produce a link.
 */
export function whatsAppLink(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  if (/^https?:\/\//i.test(value)) return value;

  const digits = value.replace(/[^\d]/g, "");
  if (digits.length < 8) return null;

  // Local Indonesian format: 08xx → 628xx.
  const normalised = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalised}`;
}

/**
 * Render the copyright line: `{year}` becomes the current year and
 * `{company}` the configured company name (falling back to the built-in
 * brand when no company was set).
 */
export function renderCopyright(
  text: string,
  companyName: string,
  now: Date = new Date(),
): string {
  const company = companyName.trim() || "PT BALI FAST TRIP";
  const template = text.trim() || DEFAULT_SITE_INFO.copyrightText;

  return template
    .replace(/\{year\}/gi, String(now.getFullYear()))
    .replace(/\{company\}/gi, company);
}
