"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  buildOrderAlerts,
  countAlertsBySeverity,
  type AlertSeverity,
  type OrderAlert,
} from "@/features/alerts/lib/alerts";
import { ChevronRightIcon, AlertIcon, BellIcon, CheckIcon } from "@/shared/components/icons";
import { useOrders } from "@/features/orders/components/orders-provider";

const SEVERITY_META: Record<
  AlertSeverity,
  {
    label: string;
    card: string;
    iconBox: string;
    iconColor: string;
    badge: string;
  }
> = {
  critical: {
    label: "Kritis",
    card: "border-red-200 dark:border-red-900/50 bg-red-50/60",
    iconBox: "bg-red-100",
    iconColor: "text-red-600 dark:text-red-400",
    badge: "bg-red-100 text-red-700 dark:text-red-300 ring-red-200",
  },
  warning: {
    label: "Peringatan",
    card: "border-amber-200 dark:border-amber-900/50 bg-amber-50/60",
    iconBox: "bg-amber-100",
    iconColor: "text-amber-600",
    badge: "bg-amber-100 text-amber-800 dark:text-amber-200 ring-amber-200",
  },
  info: {
    label: "Info",
    card: "border-sky-200 dark:border-sky-900/50 bg-sky-50/50",
    iconBox: "bg-sky-100",
    iconColor: "text-sky-600 dark:text-sky-400",
    badge: "bg-sky-100 text-sky-700 dark:text-sky-300 ring-sky-200",
  },
};

function AlertCard({ alert }: { alert: OrderAlert }) {
  const meta = SEVERITY_META[alert.severity];

  return (
    <li
      className={`flex flex-col gap-3 rounded-2xl border p-3.5 sm:flex-row sm:items-start sm:justify-between ${meta.card}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.iconBox} ${meta.iconColor}`}
        >
          {alert.severity === "info" ? (
            <BellIcon className="h-4 w-4" />
          ) : (
            <AlertIcon className="h-4 w-4" />
          )}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{alert.title}</p>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ring-1 ring-inset ${meta.badge}`}
            >
              {meta.label}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {alert.description}
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
            {alert.orderCode} • {alert.customerName}
          </p>
        </div>
      </div>

      <Link
        href={alert.actionHref}
        className="inline-flex h-8 shrink-0 items-center justify-center gap-1 self-start rounded-lg border border-white bg-white dark:bg-[#18212b] px-2.5 text-[10px] font-semibold text-forest dark:text-zinc-100 shadow-sm transition hover:border-forest/30 dark:hover:border-zinc-500 sm:self-center"
      >
        {alert.actionLabel}
        <ChevronRightIcon className="h-3 w-3" />
      </Link>
    </li>
  );
}

function SeverityCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: number;
  hint: string;
  tone: "critical" | "warning" | "info" | "neutral";
}) {
  const toneClass =
    tone === "critical"
      ? "text-red-600 dark:text-red-400"
      : tone === "warning"
        ? "text-amber-600"
        : tone === "info"
          ? "text-sky-600 dark:text-sky-400"
          : "text-forest dark:text-zinc-100";

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-[#18212b] p-3.5 shadow-[0_1px_2px_rgba(16,24,20,0.04)]">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
        {label}
      </p>
      <p className={`mt-1 text-base font-bold tracking-tight sm:text-lg ${toneClass}`}>
        {value}
      </p>
      <p className="mt-0.5 text-[10px] text-zinc-400 dark:text-zinc-500">{hint}</p>
    </div>
  );
}

export function AlertCenterView() {
  const { orders } = useOrders();

  const alerts = useMemo(() => buildOrderAlerts(orders), [orders]);
  const counts = useMemo(() => countAlertsBySeverity(alerts), [alerts]);

  return (
    <div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta">
          Menu Alert
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-forest dark:text-zinc-100 sm:text-[28px]">
          Pusat Peringatan
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
          Peringatan dihitung otomatis dari umur pesanan dan sisa pembayaran.
          Alert akan hilang sendiri setelah pesanan diperbarui atau dilunasi.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <SeverityCard
          label="Total alert"
          value={alerts.length}
          hint="Perlu perhatian saat ini"
          tone="neutral"
        />
        <SeverityCard
          label="Kritis"
          value={counts.critical}
          hint="Tahan pengiriman"
          tone="critical"
        />
        <SeverityCard
          label="Peringatan"
          value={counts.warning}
          hint="Pesanan menua"
          tone="warning"
        />
        <SeverityCard
          label="Info"
          value={counts.info}
          hint="Menunggu tindakan"
          tone="info"
        />
      </div>

      <div className="mt-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-[#18212b] shadow-[0_1px_2px_rgba(16,24,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 px-4 py-3">
          <h2 className="text-xs font-semibold text-forest dark:text-zinc-100">
            Daftar peringatan ({alerts.length})
          </h2>
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
            Diurutkan dari yang paling mendesak
          </span>
        </div>

        {alerts.length > 0 ? (
          <ul className="space-y-2.5 p-3.5">
            {alerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600">
              <CheckIcon className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Tidak ada peringatan
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Semua pesanan aktif masih dalam batas wajar. Alert otomatis muncul
              bila ada pesanan menua atau pembayaran belum tuntas.
            </p>
            <Link
              href="/pesanan"
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-forest dark:bg-[#3d566b] px-3.5 text-xs font-semibold text-white transition hover:bg-forest-700 dark:hover:bg-[#4a6580]"
            >
              Kembali ke Pesanan PO
            </Link>
          </div>
        )}
      </div>

      <section className="mt-4 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white/60 p-4">
        <h2 className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
          Aturan alert yang dipakai
        </h2>
        <ul className="mt-2 space-y-1.5 text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          <li>
            • <strong className="text-zinc-700 dark:text-zinc-300">Kritis:</strong> status Siap
            Kirim tetapi sisa pembayaran masih ada.
          </li>
          <li>
            • <strong className="text-zinc-700 dark:text-zinc-300">Peringatan:</strong> belum lunas
            lebih dari 3 hari, DP diam lebih dari 2 hari, produksi lebih dari 7
            hari, atau menunggu pelunasan lebih dari 3 hari.
          </li>
          <li>
            • <strong className="text-zinc-700 dark:text-zinc-300">Info:</strong> pesanan sudah
            lunas dan siap dikirim.
          </li>
        </ul>
      </section>
    </div>
  );
}
