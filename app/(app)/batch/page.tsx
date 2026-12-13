import type { Metadata } from "next";
import { BatchManager } from "@/components/batch-manager";

export const metadata: Metadata = {
  title: "Batch & Form Custom | KriyaTrack",
  description:
    "Buat dan atur form pemesanan custom untuk tiap batch Open PO chiessewby.",
};

export default function BatchPage() {
  return <BatchManager />;
}
