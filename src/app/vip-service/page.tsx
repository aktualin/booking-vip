import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import ServiceLayout from "@/components/sections/ServiceLayout";
import ServiceLayoutSkeleton from "@/components/sections/ServiceLayoutSkeleton";
import { getServiceLineContent } from "@/app/actions/content";
import { toServicePage } from "@/lib/servicePage";
import { servicePages } from "@/data/services";
import { breadcrumbSchema, pageMetadata, serviceSchema } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

const fallback = servicePages["vip-service"];

export const metadata: Metadata = pageMetadata({
  title: fallback.title,
  description: fallback.intro,
  path: "/vip-service",
  keywords: [
    "airport vip service bali",
    "fast track bandara bali",
    "meet and greet bandara",
    "vip airport service indonesia",
  ],
});

/**
 * The Airport VIP Service index.
 *
 * The copy comes from the `ServiceLine` row; the read happens inside a
 * Suspense boundary because a DB read during prerender is not allowed under
 * `cacheComponents`.
 */
export default function VipServicePage() {
  return (
    <>
      <JsonLd
        data={serviceSchema({
          name: "Airport VIP Service",
          description: fallback.intro,
          path: "/vip-service",
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Airport VIP Service", path: "/vip-service" },
        ])}
      />
      <Suspense fallback={<ServiceLayoutSkeleton />}>
        <VipServiceBody />
      </Suspense>
    </>
  );
}

async function VipServiceBody() {
  await connection();

  const line = await getServiceLineContent("vip-service");
  return <ServiceLayout service={toServicePage("vip-service", line)} />;
}
