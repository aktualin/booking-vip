import type { Metadata } from "next";
import LoyaltyPanel from "@/components/account/LoyaltyPanel";

export const metadata: Metadata = {
  title: "Poin & Level · BALI FAST TRIP",
  description: "Poin dan level member BALI FAST TRIP.",
};

/** The points & level page of the account area. */
export default function AccountLoyaltyPage() {
  return <LoyaltyPanel />;
}
