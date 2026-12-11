"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import type { ForecastResponse } from "@/lib/types";
import {
  AlertIcon,
  ChartIcon,
  ExternalLinkIcon,
  RefreshIcon,
  SparklesIcon,
} from "./icons";

type LoadState =
  | { status: "loading" }
  | { status: "success"; data: ForecastResponse }
  | { status: "error"; detail: string };

const DASHBOARD_URL = "https://lookerstudio.google.com/";

function LoadingSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]" aria-hidden="true">
      <div className="animate-pulse rounded-2xl bg-forest/90 p-6">
        <div className="h-2.5 w-32 rounded bg-white/20" />
        <div className="mt-4 h-10 w-56 rounded bg-white/20" />
        <div className="mt-4 flex gap-2">
          <div className="h-6 w-24 rounded-full bg-white/15" />
          <div className="h-6 w-24 rounded-full bg-white/15" />
        </div>
        <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
          <div className="h-10 rounded bg-white/10" />
          <div className="h-10 rounded bg-white/10" />
          <div className="h-10 rounded bg-white/10" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
        <div className="h-24 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
      </div>
      <p className="sr-only">Memuat prediksi omzet...</p>
    </div>
  );
}

function ForecastSummaryCard({ data }: { data: ForecastResponse }) {
  const growthPositive = data.growthPct >= 0;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-forest p-5 text-white shadow-[0_18px_45px_-30px_rgba(27,54,38,0.9)] sm:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cream/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-6 h-40 w-40 rounded-full bg-terracotta/20 blur-2xl" />

      <div className="relative">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream/70">
          <SparklesIcon className="h-3.5 w-3.5" />
          Estimasi omzet {data.month}
        </div>

        <p className="mt-2 text-3xl font-bold tracking-tight sm:text-[38px]">
          {formatCurrency(data.predictedRevenue)}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${
              growthPositive
                ? "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30"
                : "bg-red-400/15 text-red-200 ring-red-300/30"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={`h-3 w-3 ${growthPositive ? "" : "rotate-180"}`}
              aria-hidden="true"
            >
              <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {growthPositive ? "+" : ""}
            {data.growthPct.toLocaleString("id-ID")}% vs sesi sebelumnya
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/70 ring-1 ring-inset ring-white/15">
            Keyakinan model {data.confidencePct}%
          </span>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-wide text-white/45">
              Rata-rata order
            </p>
            <p className="mt-1 text-xs font-semibold text-cream">
              {formatCurrency(data.basis.averageOrderValue)}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-wide text-white/45">
              Pesanan lunas
            </p>
            <p className="mt-1 text-xs font-semibold text-cream">
              {formatNumber(data.basis.paidOrders)} pesanan
            </p>
          </div>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-wide text-white/45">
              Sesi dianalisis
            </p>
            <p className="mt-1 text-xs font-semibold text-cream">
              {formatNumber(data.basis.sessionsAnalyzed)} sesi PO
            </p>
          </div>
        </div>

        <p className="mt-4 text-[10px] leading-relaxed text-white/50">
          {data.note}
        </p>
        <p className="mt-2 font-mono text-[9px] text-white/35">
          {data.source} • {formatDateTime(data.generatedAt)} WIB
        </p>
      </div>
    </section>
  );
}

function ApiFallbackAlert({
  detail,
  onRetry,
}: {
  detail: string;
  onRetry: () => void;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div
        role="alert"
        className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <AlertIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-amber-900">
              Prediksi omzet belum dapat dimuat
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-amber-800/90">
              Layanan prediksi sedang tidak merespons. Data pesanan, pelacakan,
              dan menu lain tetap dapat digunakan seperti biasa.
            </p>
            <p className="mt-2 rounded-lg bg-white/60 px-2.5 py-1.5 font-mono text-[10px] text-amber-800">
              {detail}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-forest px-3.5 text-[11px] font-semibold text-white transition hover:bg-forest-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
              >
                <RefreshIcon className="h-3.5 w-3.5" />
                Coba lagi
              </button>
              <Link
                href="/pesanan"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-amber-300 bg-white/70 px-3.5 text-[11px] font-semibold text-amber-900 transition hover:bg-white"
              >
                Kembali ke Pesanan PO
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
        <h3 className="text-xs font-semibold text-forest">Yang bisa dilakukan</h3>
        <ul className="mt-2.5 space-y-2 text-[11px] leading-relaxed text-zinc-500">
          <li>• Periksa koneksi internet lalu tekan Coba lagi.</li>
          <li>• Tunggu beberapa saat bila layanan sedang diperbarui.</li>
          <li>• Lanjutkan pengelolaan pesanan tanpa kehilangan data.</li>
        </ul>
      </div>
    </div>
  );
}

function ExternalDashboardLink() {
  return (
    <a
      href={DASHBOARD_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] transition hover:border-forest/30 hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream text-forest">
          <ChartIcon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-semibold text-forest">Dashboard analitik</p>
          <p className="text-[10px] text-zinc-500">
            Buka visualisasi data penjualan di tab baru
          </p>
        </div>
      </div>
      <ExternalLinkIcon className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:text-forest" />
    </a>
  );
}

export function ForecastView() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);

    async function load() {
      try {
        const response = await fetch(
          `/api/forecast${simulateFailure ? "?fail=1" : ""}`,
          { signal: controller.signal, cache: "no-store" },
        );

        if (!response.ok) {
          throw new Error(`Layanan mengembalikan HTTP ${response.status}.`);
        }

        const data = (await response.json()) as ForecastResponse;
        if (!cancelled) {
          setState({ status: "success", data });
        }
      } catch (error) {
        if (cancelled) return;
        const detail =
          error instanceof DOMException && error.name === "AbortError"
            ? "Permintaan melebihi batas waktu 6 detik."
            : error instanceof Error
              ? error.message
              : "Tidak dapat terhubung ke layanan prediksi.";
        setState({ status: "error", detail });
      } finally {
        window.clearTimeout(timer);
      }
    }

    load();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [simulateFailure, attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  function toggleSimulation(checked: boolean) {
    setState({ status: "loading" });
    setSimulateFailure(checked);
  }

  return (
    <div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta">
          Menu Prediksi Omzet
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-forest sm:text-[28px]">
          Prediksi Omzet
        </h1>
        <p className="mt-1 max-w-xl text-sm text-zinc-500">
          Proyeksi pendapatan bulan depan berdasarkan rekap sesi PO, lengkap
          dengan tautan ke dashboard analitik eksternal.
        </p>
      </div>

      <div className="mt-5">
        {state.status === "loading" && <LoadingSkeleton />}

        {state.status === "error" && (
          <ApiFallbackAlert detail={state.detail} onRetry={retry} />
        )}

        {state.status === "success" && (
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <ForecastSummaryCard data={state.data} />

            <div className="space-y-4">
              <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)]">
                <h2 className="text-xs font-semibold text-forest">
                  Cara membaca prediksi
                </h2>
                <ul className="mt-2.5 space-y-2 text-[11px] leading-relaxed text-zinc-500">
                  <li>
                    • Angka merupakan <strong className="text-zinc-700">estimasi</strong>{" "}
                    untuk perencanaan sesi PO berikutnya, bukan jaminan omzet.
                  </li>
                  <li>
                    • Perhitungan memakai data dummy pesanan dan konversi DP
                    tiga sesi terakhir.
                  </li>
                  <li>
                    • Gunakan hasil ini untuk menyiapkan bahan, kuota produksi,
                    dan target pelunasan.
                  </li>
                </ul>
              </section>

              <ExternalDashboardLink />
            </div>
          </div>
        )}
      </div>

      <section className="mt-4 rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[11px] font-semibold text-zinc-700">
              Kontrol demo QA
            </h2>
            <p className="mt-0.5 text-[10px] leading-relaxed text-zinc-500">
              Simulasikan layanan prediksi mati untuk menguji tampilan fallback,
              lalu matikan kembali untuk memuat data normal. Menu lain tidak
              terpengaruh.
            </p>
          </div>
          <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 select-none">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(event) => toggleSimulation(event.target.checked)}
              className="peer sr-only"
            />
            <span className="relative h-5 w-9 rounded-full bg-zinc-200 transition peer-checked:bg-terracotta">
              <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
            </span>
            <span className="sr-only">Simulasikan layanan prediksi mati</span>
          </label>
        </div>
      </section>

      {state.status === "loading" && (
        <p className="mt-3 text-[10px] text-zinc-400">
          Meminta data prediksi terbaru...
        </p>
      )}
    </div>
  );
}
