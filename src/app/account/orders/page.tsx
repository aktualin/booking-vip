import type { Metadata } from "next";
import OrdersPanel from "@/components/account/OrdersPanel";

export const metadata: Metadata = {
  title: "Pesanan · BALI FAST TRIP",
  description: "Riwayat pesanan dan invoice BALI FAST TRIP.",
};

/** The order history page of the account area. */
export default function AccountOrdersPage() {
  return <OrdersPanel />;
}
