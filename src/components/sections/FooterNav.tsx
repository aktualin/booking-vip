"use client";

import Link from "next/link";
import { serviceNav } from "@/data/services";
import { useLocale } from "@/components/providers/LocaleProvider";
import { SERVICE_LABEL_KEYS } from "@/lib/serviceLabels";
import type { DictKey } from "@/i18n";

/**
 * The footer link columns — the real service routes, company pages and the
 * support / legal documents.
 *
 * A client component because the labels come from the locale dictionary;
 * the surrounding footer is a server component that reads the site-info
 * setting from the database.
 */
export default function FooterNav({
  whatsappHref,
  email,
}: {
  whatsappHref?: string | null;
  email?: string;
}) {
  const { t } = useLocale();

  const linkClass = "text-muted transition-colors hover:text-brand";

  return (
    <>
      {/* The Services column lists exactly the navigable service lines. */}
      <div>
        <h3 className="mb-3 text-sm font-bold text-ink">
          {t("footer.services")}
        </h3>
        <ul className="space-y-2 text-sm">
          {serviceNav.map((s) => {
            const key: DictKey | undefined = SERVICE_LABEL_KEYS[s.label];
            return (
              <li key={s.href}>
                <Link href={s.href} className={linkClass}>
                  {key ? t(key) : s.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Company pages — the about blocks on the home page. */}
      <div>
        <h3 className="mb-3 text-sm font-bold text-ink">
          {t("footer.company")}
        </h3>
        <ul className="space-y-2 text-sm">
          <li>
            <Link href="/#about" className={linkClass}>
              {t("footer.aboutUs")}
            </Link>
          </li>
          <li>
            <Link href="/#how-it-works" className={linkClass}>
              {t("footer.howItWorks")}
            </Link>
          </li>
          {whatsappHref ? (
            <li>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {t("footer.contact")}
              </a>
            </li>
          ) : email ? (
            <li>
              <a href={`mailto:${email}`} className={linkClass}>
                {t("footer.contact")}
              </a>
            </li>
          ) : null}
        </ul>
      </div>

      {/* Support + legal documents. */}
      <div>
        <h3 className="mb-3 text-sm font-bold text-ink">
          {t("footer.support")}
        </h3>
        <ul className="space-y-2 text-sm">
          <li>
            <Link href="/account/help" className={linkClass}>
              {t("footer.helpCenter")}
            </Link>
          </li>
          <li>
            <Link href="/account/help#faq" className={linkClass}>
              {t("footer.faq")}
            </Link>
          </li>
          <li>
            <Link href="/privacy" className={linkClass}>
              {t("footer.privacyPolicy")}
            </Link>
          </li>
          <li>
            <Link href="/terms" className={linkClass}>
              {t("footer.terms")}
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
}
