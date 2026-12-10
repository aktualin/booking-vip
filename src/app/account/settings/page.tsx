import type { Metadata } from "next";
import SettingsPanel from "@/components/account/SettingsPanel";

export const metadata: Metadata = {
  title: "Pengaturan · BALI FAST TRIP",
  description: "Pengaturan akun, keamanan dan notifikasi BALI FAST TRIP.",
};

/** The settings page of the account area. */
export default function AccountSettingsPage() {
  return <SettingsPanel />;
}
