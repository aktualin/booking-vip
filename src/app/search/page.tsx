import { Suspense } from "react";
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import BottomTabBar from "@/components/sections/BottomTabBar";
import Footer from "@/components/sections/Footer";
import SearchResults from "@/components/sections/SearchResults";
import SearchFallback from "./SearchFallback";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pencarian",
  description:
    "Cari layanan fast track bandara, e-VOA, transport, tour, dan promo Bali VIP Fasttrack.",
  path: "/search",
  noIndex: true,
});

export default function SearchPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white pb-20 lg:pb-0">
      <Header variant="solid" />

      <main className="flex-1">
        <Suspense fallback={<SearchFallback />}>
          <SearchResults />
        </Suspense>
      </main>

      <Footer />
      <BottomTabBar />
    </div>
  );
}
