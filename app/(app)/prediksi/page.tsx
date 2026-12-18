import type { Metadata } from "next";
import { KriyaTrackEmbed } from "@/features/analytics/components/kriyatrack-embed";

export const metadata: Metadata = {
  title: "Prediksi | KriyaTrack",
  description: "Dashboard analitik dan prediksi penjualan KriyaTrack.",
};

export default function PrediksiPage() {
  return (
    <div className="min-h-full">
      <div className="mx-auto w-full max-w-[1600px] space-y-4">
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-forest-olive dark:text-[#9db3c4]">
            KriyaTrack • Analitik
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-forest dark:text-zinc-100">
            Prediksi &amp; Analitik
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Dashboard analitik UMKM Chiessewby (Streamlit) — tema otomatis
            mengikuti mode terang/gelap.
          </p>
        </div>
        <KriyaTrackEmbed />
      </div>
    </div>
  );
}
