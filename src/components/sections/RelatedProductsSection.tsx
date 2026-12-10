"use client";

import { useEffect, useState } from "react";
import { getRelatedProducts } from "@/app/actions/catalog";
import { ProductCard } from "@/components/cards";
import Carousel from "@/components/ui/Carousel";
import { useLocale } from "@/components/providers/LocaleProvider";
import type { ProductCardDTO } from "@/types";

/**
 * Displays related products from the same service line at the bottom of a
 * product detail page.
 */
export default function RelatedProductsSection({
  lineSlug,
  excludeSlug,
  titleEn = "Similar Services You May Like",
  titleId = "Produk Terkait Lainnya",
}: {
  lineSlug: string;
  excludeSlug: string;
  titleEn?: string;
  titleId?: string;
}) {
  const { lang } = useLocale();
  const [items, setItems] = useState<ProductCardDTO[]>([]);

  useEffect(() => {
    let cancelled = false;
    getRelatedProducts(lineSlug, excludeSlug, 8).then((res) => {
      if (!cancelled) setItems(res);
    });
    return () => {
      cancelled = true;
    };
  }, [lineSlug, excludeSlug]);

  if (items.length === 0) return null;

  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="mb-4 text-xl font-extrabold tracking-tight text-ink">
        {lang === "id" ? titleId : titleEn}
      </h2>
      <Carousel>
        {items.map((p) => (
          <ProductCard key={p.slug} product={p} href={`/${lineSlug}/${p.slug}`} />
        ))}
      </Carousel>
    </section>
  );
}
