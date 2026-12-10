import type { Metadata } from "next";
import HelpPanel from "@/components/account/HelpPanel";

export const metadata: Metadata = {
  title: "Bantuan · BALI FAST TRIP",
  description: "Pusat bantuan BALI FAST TRIP.",
};

/** The help centre — still being written. */
export default function AccountHelpPage() {
  return <HelpPanel />;
}
