import { connection } from "next/server";
import { db } from "@/prisma/db";
import {
  DEFAULT_SITE_INFO,
  SITE_INFO_SETTING_KEY,
  type SiteInfoDTO,
} from "@/lib/site-info.shared";

export {
  DEFAULT_SITE_INFO,
  SITE_INFO_SETTING_KEY,
  renderCopyright,
  whatsAppLink,
} from "@/lib/site-info.shared";
export type { SiteInfoDTO } from "@/lib/site-info.shared";

/**
 * Site identity & legal documents.
 *
 * The configuration lives in the `Setting` table under the key `site.info`
 * as a JSON object, so the admin can change the footer identity, the social
 * links and the legal documents without a deploy:
 *
 *   {
 *     "companyName": "PT BALI FAST TRIP",
 *     "address": "Jl. …, Denpasar, Bali",
 *     "instagram": "https://instagram.com/…",
 *     "whatsapp": "62812…",
 *     "facebook": "https://facebook.com/…",
 *     "email": "cs@…",
 *     "phone": "+62 …",
 *     "appStoreUrl": "https://apps.apple.com/…",
 *     "playStoreUrl": "https://play.google.com/…",
 *     "copyrightText": "© {year} PT BALI FAST TRIP. All rights reserved.",
 *     "termsHtml": "<h2>…</h2>",
 *     "privacyHtml": "<h2>…</h2>"
 *   }
 *
 * The pure helpers (type, defaults, WhatsApp link, copyright) live in
 * `site-info.shared.ts` so the footer's client view can import them without
 * pulling the database into the browser bundle.
 */

/** Read a string field from the stored JSON value. */
function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

/** Migrate stored brand copy to the current brand name. */
function normaliseBrandText(text: string): string {
  return text
    .replace(/\bBali VIP Fasttrack\b/g, "PT BALI FAST TRIP")
    .replace(/\bBooking VIP\b/g, "BALI FAST TRIP");
}

/** Normalise a raw JSON value into the site-info configuration. */
export function parseSiteInfo(raw: unknown): SiteInfoDTO {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...DEFAULT_SITE_INFO };
  }

  const value = raw as Record<string, unknown>;
  const social = (value.social && typeof value.social === "object"
    ? value.social
    : value) as Record<string, unknown>;

  return {
    companyName: normaliseBrandText(
      readString(value.companyName, DEFAULT_SITE_INFO.companyName).trim(),
    ),
    address: readString(value.address, DEFAULT_SITE_INFO.address).trim(),
    instagram: readString(social.instagram ?? value.instagram, "").trim(),
    whatsapp: readString(social.whatsapp ?? value.whatsapp, "").trim(),
    facebook: readString(social.facebook ?? value.facebook, "").trim(),
    email: readString(value.email, "").trim(),
    phone: readString(value.phone, "").trim(),
    appStoreUrl: readString(value.appStoreUrl, "").trim(),
    playStoreUrl: readString(value.playStoreUrl, "").trim(),
    copyrightText: normaliseBrandText(
      readString(value.copyrightText, DEFAULT_SITE_INFO.copyrightText).trim(),
    ),
    termsHtml: readString(value.termsHtml, ""),
    privacyHtml: readString(value.privacyHtml, ""),
  };
}

/**
 * Read the site-info configuration from the database.
 *
 * A database problem must never break the public footer — the defaults are
 * returned instead.
 */
export async function getSiteInfo(): Promise<SiteInfoDTO> {
  // The footer reads this on every page, including pages that used to
  // prerender — opting into a request-time render keeps the configured
  // identity (and the copyright year) always fresh. Deliberately outside
  // the try/catch: swallowing the dynamic-render signal would silently
  // prerender pages with the default footer.
  await connection();

  try {
    const rows = await db.orm.public.Setting
      .select("key", "value")
      .where({ key: SITE_INFO_SETTING_KEY })
      .all();

    const raw = rows[0]?.value;
    if (raw == null) return { ...DEFAULT_SITE_INFO };

    return parseSiteInfo(raw);
  } catch {
    return { ...DEFAULT_SITE_INFO };
  }
}

/**
 * Save the site-info configuration.
 *
 * The row is created when it does not exist yet and updated otherwise, so
 * the key stays unique.
 */
export async function saveSiteInfo(info: SiteInfoDTO): Promise<void> {
  const value = {
    companyName: info.companyName,
    address: info.address,
    social: {
      instagram: info.instagram,
      whatsapp: info.whatsapp,
      facebook: info.facebook,
    },
    email: info.email,
    phone: info.phone,
    appStoreUrl: info.appStoreUrl,
    playStoreUrl: info.playStoreUrl,
    copyrightText: info.copyrightText,
    termsHtml: info.termsHtml,
    privacyHtml: info.privacyHtml,
  };

  const existing = await db.orm.public.Setting
    .select("key")
    .where({ key: SITE_INFO_SETTING_KEY })
    .first();

  if (existing) {
    await db.orm.public.Setting
      .where({ key: SITE_INFO_SETTING_KEY })
      .update({ value: value as never });
    return;
  }

  await db.orm.public.Setting.create({
    key: SITE_INFO_SETTING_KEY,
    value: value as never,
  });
}
