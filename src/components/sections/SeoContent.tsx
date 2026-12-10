"use client";

import Container from "@/components/ui/Container";
import { CheckIcon } from "@/components/icons";
import { copyText } from "@/lib/content";
import { useMountedLocale } from "@/lib/useMountedLocale";
import type { SeoBlockDTO } from "@/types";

/**
 * SEO body copy. Strictly DB-backed (`SeoBlock` table) — the copy is
 * bilingual and resolved in the active language on the client. When the
 * database has no active blocks the section renders nothing at all; there is
 * no static fallback content.
 *
 * Sits above the footer on the home page, explaining the service in plain
 * language (why us, how it works, about the company).
 */
export default function SeoContent({ blocks }: { blocks?: SeoBlockDTO[] }) {
  const { lang } = useMountedLocale();

  if (!blocks || blocks.length === 0) return null;

  return (
    <section className="bg-white">
      <Container className="space-y-12 border-t border-line py-12">
        {blocks.map((block, blockIndex) => (
          <div
            key={block.slug}
            id={
              blockIndex === 0
                ? "about"
                : blockIndex === 1
                  ? "how-it-works"
                  : undefined
            }
            className="scroll-mt-24"
          >
            <h2 className="mb-6 text-xl font-extrabold text-ink md:text-2xl">
              {copyText(block.title, lang)}
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {block.sections.map((s) => (
                <div key={s.heading.en} className="flex gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <CheckIcon width={15} height={15} />
                  </span>
                  <div>
                    <h3 className="mb-1.5 text-base font-bold text-ink">
                      {copyText(s.heading, lang)}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted">
                      {copyText(s.body, lang)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}
