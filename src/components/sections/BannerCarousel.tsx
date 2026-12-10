"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { copyText } from "@/lib/content";
import { useMountedLocale } from "@/lib/useMountedLocale";
import type { BannerDTO } from "@/types";

const AUTOPLAY_MS = 6000;

/**
 * The home promotional banners as a carousel — all active `Banner` rows in
 * their operator-defined order. Autoplay pauses on hover/focus and is turned
 * off entirely for visitors who prefer reduced motion. A single banner
 * renders as a static hero, without arrows or dots.
 */
export default function BannerCarousel({ banners }: { banners: BannerDTO[] }) {
  const { t, lang } = useMountedLocale();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const count = banners.length;

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  // Autoplay — skipped entirely when the visitor prefers reduced motion.
  useEffect(() => {
    if (count < 2 || paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [count, paused]);

  if (count === 0) return null;

  const banner = banners[index] ?? banners[0]!;
  const title = copyText(banner.title, lang);
  const subtitle = copyText(banner.subtitle, lang);
  const cta = copyText(banner.cta, lang);

  return (
    <Container as="section" className="pt-8">
      <div
        className="relative"
        role="region"
        aria-roledescription="carousel"
        aria-label={title}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          const end = e.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start == null || end == null) return;
          if (Math.abs(end - start) < 40) return;
          go(index + (end < start ? 1 : -1));
        }}
      >
        <div
          className={`relative flex min-h-[220px] items-end overflow-hidden rounded-2xl bg-gradient-to-r ${banner.tone} md:min-h-[320px]`}
        >
          {banner.imageUrl ? (
            <>
              <Image
                key={banner.slug}
                src={banner.imageUrl}
                alt=""
                fill
                sizes="(max-width: 1200px) 100vw, 1200px"
                priority={index === 0}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
            </>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(50rem_22rem_at_85%_-20%,rgba(255,255,255,0.28),transparent_65%)]" />
          )}

          <div className="relative max-w-xl p-6 md:p-10">
            <h2 className="text-2xl font-extrabold leading-tight text-white md:text-4xl">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-2 text-sm text-white/90 md:text-base">
                {subtitle}
              </p>
            ) : null}
            {cta && banner.ctaHref ? (
              <Link
                href={banner.ctaHref}
                className="mt-5 inline-flex items-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-brand shadow-sm transition hover:bg-white/90"
              >
                {cta}
              </Link>
            ) : null}
          </div>
        </div>

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={t("carousel.prev")}
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition hover:bg-white md:left-4"
            >
              <ChevronLeft width={18} height={18} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={t("carousel.next")}
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition hover:bg-white md:right-4"
            >
              <ChevronRight width={18} height={18} />
            </button>

            <div className="absolute bottom-4 right-5 flex items-center gap-1.5 md:right-8">
              {banners.map((b, i) => (
                <button
                  key={b.slug}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${i + 1} / ${count}`}
                  aria-current={i === index}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index
                      ? "w-6 bg-white"
                      : "w-1.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </Container>
  );
}
