import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/sections/Footer";
import BottomTabBar from "@/components/sections/BottomTabBar";
import TourDetailClient from "@/components/tour/TourDetailClient";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Detail Paket Tour",
  description:
    "Detail paket tour Bali dan Indonesia: itinerary, fasilitas, harga, dan cara pemesanan dengan guide privat serta antar-jemput.",
  keywords: ["paket tour bali", "tour bali", "paket wisata"],
});

export default function TourPackageDetailPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white pb-20 lg:pb-0">
      <Suspense>
        <Header variant="solid" />
      </Suspense>
      <main className="flex-1">
        <Suspense>
          <TourDetailClient />
        </Suspense>
      </main>
      <Footer />
      <BottomTabBar />
    </div>
  );
}
