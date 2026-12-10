import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/sections/Footer";
import BottomTabBar from "@/components/sections/BottomTabBar";
import ProductDetail from "@/components/sections/ProductDetail";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Detail e-VOA",
  description:
    "Detail paket e-VOA Indonesia: masa berlaku, waktu proses, dan cara pengajuan visa on arrival secara online.",
});

export default function EvoaDetailPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white pb-20 lg:pb-0">
      <Suspense>
        <Header variant="solid" />
      </Suspense>
      <main className="flex-1">
        <Suspense>
          <ProductDetail lineSlug="evoa" />
        </Suspense>
      </main>
      <Footer />
      <BottomTabBar />
    </div>
  );
}
