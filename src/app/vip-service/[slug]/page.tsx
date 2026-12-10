import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/sections/Footer";
import BottomTabBar from "@/components/sections/BottomTabBar";
import ProductDetail from "@/components/sections/ProductDetail";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Detail Layanan VIP",
  description:
    "Detail layanan Airport VIP Service Bali: fasilitas, harga, dan cara pesan fast track, meet & greet, serta lounge bandara.",
});

export default function VipServiceDetailPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white pb-20 lg:pb-0">
      <Suspense>
        <Header variant="solid" />
      </Suspense>
      <main className="flex-1">
        <Suspense>
          <ProductDetail lineSlug="vip-service" />
        </Suspense>
      </main>
      <Footer />
      <BottomTabBar />
    </div>
  );
}
