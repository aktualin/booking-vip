import type { Metadata } from "next";
import AccountHub from "@/components/account/AccountHub";

export const metadata: Metadata = {
  title: "Pusat Akun · BALI FAST TRIP",
  description: "Pusat akun BALI FAST TRIP — profil, poin, pembayaran, review dan pesanan.",
};

/** The account hub — the landing page of the customer account area. */
export default function AccountPage() {
  return <AccountHub />;
}
