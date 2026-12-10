"use client";

import Link from "next/link";
import Container from "@/components/ui/Container";
import Logo from "@/components/layout/Logo";
import FooterNav from "@/components/sections/FooterNav";
import {
  FacebookIcon,
  InstagramIcon,
  PaymentBrandIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { useMountedLocale } from "@/lib/useMountedLocale";
import {
  renderCopyright,
  type SiteInfoDTO,
} from "@/lib/site-info.shared";

/** A small label + content pair inside the trust row. */
function FooterBadge({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-bold text-ink">{title}</h3>
      {children}
    </div>
  );
}

/** A dark app-store pill; only rendered when the operator set a URL. */
function AppBadge({
  href,
  name,
  prefix,
}: {
  href: string;
  name: string;
  prefix: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-white transition hover:bg-ink/85"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden
      >
        <path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.2 0 2-1.1 2.8-2.2.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.6-1-2.6-3.7ZM14.1 5.7c.6-.8 1.1-1.9 1-3-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2-.5 2.7-1.3Z" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[9px] font-medium uppercase tracking-wide text-white/70">
          {prefix}
        </span>
        <span className="mt-0.5 text-xs font-bold">{name}</span>
      </span>
    </a>
  );
}

/**
 * The white footer body — the tiket.com-style identity, contact and link
 * columns plus the trust badges. Kept as a client component so the copy
 * follows the active locale; the server wrapper reads `site.info` from the
 * database and passes it down.
 */
export default function FooterView({
  site,
  waHref,
}: {
  site: SiteInfoDTO;
  waHref: string | null;
}) {
  const { t } = useMountedLocale();

  const phoneDigits = site.phone.replace(/[^\d+]/g, "");
  const socials = [
    site.instagram
      ? {
          key: "instagram",
          href: site.instagram,
          label: "Instagram",
          icon: <InstagramIcon size={17} />,
        }
      : null,
    waHref
      ? {
          key: "whatsapp",
          href: waHref,
          label: "WhatsApp",
          icon: <WhatsAppIcon size={17} />,
        }
      : null,
    site.facebook
      ? {
          key: "facebook",
          href: site.facebook,
          label: "Facebook",
          icon: <FacebookIcon size={17} />,
        }
      : null,
  ].filter((s) => s !== null);

  return (
    <footer className="border-t border-line bg-white text-muted">
      <Container className="py-10 md:py-12">
        {/* Identity, contact and link columns */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          {/* Company identity */}
          <div>
            <Logo dark />
            <p className="mt-4 text-sm font-semibold text-ink">
              {site.companyName || "PT BALI FAST TRIP"}
            </p>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed">
              {site.address || "Bali · Jakarta · Surabaya · Medan, Indonesia"}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed">
              {t("footer.brandBlurb")}
            </p>
            {socials.length > 0 ? (
              <div className="mt-4 flex items-center gap-2.5">
                {socials.map((s) => (
                  <Link
                    key={s.key}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    {s.icon}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-ink">
              {t("footer.contactUs")}
            </h3>
            <ul className="space-y-2 text-sm">
              {waHref ? (
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-brand"
                  >
                    {t("footer.chat")}
                  </a>
                </li>
              ) : null}
              {site.email ? (
                <li>
                  <a
                    href={`mailto:${site.email}`}
                    className="transition-colors hover:text-brand"
                  >
                    {site.email}
                  </a>
                </li>
              ) : null}
              {site.phone ? (
                <li>
                  <a
                    href={`tel:${phoneDigits}`}
                    className="transition-colors hover:text-brand"
                  >
                    {site.phone}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          {/* Services / Company / Support columns */}
          <FooterNav whatsappHref={waHref} email={site.email} />
        </div>

        {/* Trust badges */}
        <div className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {site.appStoreUrl || site.playStoreUrl ? (
            <FooterBadge title={t("footer.downloadApp")}>
              <div className="flex flex-wrap gap-2">
                {site.appStoreUrl ? (
                  <AppBadge
                    href={site.appStoreUrl}
                    name={t("footer.appStore")}
                    prefix={t("footer.downloadOn")}
                  />
                ) : null}
                {site.playStoreUrl ? (
                  <AppBadge
                    href={site.playStoreUrl}
                    name={t("footer.googlePlay")}
                    prefix={t("footer.getItOn")}
                  />
                ) : null}
              </div>
            </FooterBadge>
          ) : null}

          <FooterBadge title={t("footer.partner")}>
            <p className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink">
              <span className="text-base leading-none">🇮🇩</span>
              {t("footer.officialPartner")}
            </p>
          </FooterBadge>

          <FooterBadge title={t("footer.secure")}>
            <div className="flex flex-wrap items-center gap-2.5">
              {(["visa", "mastercard", "jcb", "amex", "qris"] as const).map(
                (brand) => (
                  <PaymentBrandIcon key={brand} brand={brand} height={18} />
                )
              )}
            </div>
          </FooterBadge>

          <FooterBadge title={t("footer.awards")}>
            <p className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink">
              <span className="text-base leading-none">🏆</span>
              {t("footer.trusted")}
            </p>
          </FooterBadge>
        </div>

        <p className="mt-8 border-t border-line pt-6 text-center text-xs text-muted">
          {renderCopyright(site.copyrightText, site.companyName)}
        </p>
      </Container>
    </footer>
  );
}
