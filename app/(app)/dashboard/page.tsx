import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard | KriyaTrack",
  description:
    "Ringkasan pesanan aktif, pembayaran, alert, dan kesiapan produksi chiessewby.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
