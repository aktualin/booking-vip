"use client";

import Link from "next/link";
import Container from "@/components/ui/Container";
import {
  ArrowRightIcon,
  CarIcon,
  CompassIcon,
  PassportIcon,
  PlaneIcon,
} from "@/components/icons";
import { serviceNav } from "@/data/services";
import { SERVICE_LABEL_KEYS } from "@/lib/serviceLabels";
import { useMountedLocale } from "@/lib/useMountedLocale";
import type { DictKey } from "@/i18n";

/**
 * The four service shortcuts right under the hero — the tiket.com-style
 * "what do you need" grid. Every card is a real route from `serviceNav`;
 * the labels and descriptions come from the locale dictionary.
 */

const SLUG_META: Record<
  string,
  { description: DictKey; icon: typeof PlaneIcon; tone: string }
> = {
  "vip-service": {
    description: "home.shortcutVip",
    icon: PlaneIcon,
    tone: "bg-sky-50 text-sky-600",
  },
  transport: {
    description: "home.shortcutTransport",
    icon: CarIcon,
    tone: "bg-emerald-50 text-emerald-600",
  },
  "tour-package": {
    description: "home.shortcutTour",
    icon: CompassIcon,
    tone: "bg-amber-50 text-amber-600",
  },
  evoa: {
    description: "home.shortcutEvoa",
    icon: PassportIcon,
    tone: "bg-violet-50 text-violet-600",
  },
};

/** The DB / nav line slug of a nav entry ("/airport-vip" → "vip-service"). */
function lineSlugOf(href: string): string {
  return href === "/airport-vip" ? "vip-service" : href.replace(/^\//, "");
}

export default function ServiceShortcuts() {
  const { t } = useMountedLocale();

  return (
    <Container as="section" className="pt-8">
      <h2 className="mb-4 text-xl font-extrabold text-ink md:text-2xl">
        {t("home.shortcutsTitle")}
      </h2>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {serviceNav.map((s) => {
          const slug = lineSlugOf(s.href);
          const meta = SLUG_META[slug];
          const labelKey = SERVICE_LABEL_KEYS[s.label];
          const Icon = meta?.icon ?? PlaneIcon;

          return (
            <Link
              key={s.href}
              href={s.href}
              className="group flex items-start gap-3 rounded-2xl border border-line bg-white p-4 transition-shadow hover:shadow-lg hover:shadow-slate-900/5"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta?.tone ?? "bg-brand-soft text-brand"}`}
              >
                <Icon width={22} height={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-sm font-bold text-ink">
                  <span className="truncate">
                    {labelKey ? t(labelKey) : s.label}
                  </span>
                  <ArrowRightIcon
                    width={14}
                    height={14}
                    className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                  />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-muted">
                  {meta ? t(meta.description) : ""}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </Container>
  );
}
