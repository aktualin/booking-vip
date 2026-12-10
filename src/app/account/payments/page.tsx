import type { Metadata } from "next";
import PaymentsPanel from "@/components/account/PaymentsPanel";

export const metadata: Metadata = {
  title: "Metode Pembayaran · BALI FAST TRIP",
  description: "Kartu tersimpan dan Xendit.",
};

/** The payment methods page of the account area. */
export default function AccountPaymentsPage() {
  return <PaymentsPanel />;
}
