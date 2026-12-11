import { NextResponse, type NextRequest } from "next/server";
import type { ForecastResponse } from "@/lib/types";

export async function GET(request: NextRequest) {
  const simulateFailure = request.nextUrl.searchParams.get("fail") === "1";

  if (simulateFailure) {
    return NextResponse.json(
      { message: "Layanan prediksi sedang tidak tersedia (simulasi kegagalan)." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const payload: ForecastResponse = {
    month: "Januari 2027",
    predictedRevenue: 9450000,
    growthPct: 12.4,
    confidencePct: 82,
    generatedAt: new Date().toISOString(),
    source: "KriyaTrack Forecast API v1",
    basis: {
      averageOrderValue: 261500,
      paidOrders: 18,
      sessionsAnalyzed: 3,
    },
    note: "Estimasi dihitung dari rata-rata nilai pesanan dan konversi DP pada tiga sesi Open PO terakhir. Seluruh angka menggunakan data dummy untuk keperluan demo.",
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
