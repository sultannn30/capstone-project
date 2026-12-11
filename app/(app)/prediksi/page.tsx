import type { Metadata } from "next";
import { ForecastView } from "@/components/forecast-view";

export const metadata: Metadata = {
  title: "Prediksi Omzet | KriyaTrack",
  description:
    "Proyeksi pendapatan bulan depan untuk chiessewby beserta fallback UI saat layanan prediksi tidak tersedia.",
};

export default function ForecastPage() {
  return <ForecastView />;
}
