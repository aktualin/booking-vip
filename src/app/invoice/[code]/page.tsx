import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getBranding, type BrandInfo } from "@/lib/branding";
import GuestInvoiceClient from "@/components/invoice/GuestInvoiceClient";

export const metadata: Metadata = {
  title: "Invoice · BALI FAST TRIP",
  description: "Invoice BALI FAST TRIP.",
  robots: { index: false, follow: false },
};

/**
 * The public invoice page — no login required.
 *
 * Guests prove ownership with the booking code plus the contact email (taken
 * from the browser when it matches, otherwise asked for), the same rule the
 * payment flow uses.
 */
export default function Page({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <InvoiceStep params={params} />
    </Suspense>
  );
}

/** The dynamic part: the booking code from the path. */
async function InvoiceStep({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  await connection();

  const { code } = await params;
  const brand = await getBranding();

  return <GuestInvoiceClient code={code} brand={brand} />;
}