"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { exportOrdersCsv } from "@/features/orders/lib/csv";
import { countByStatus } from "@/features/orders/lib/filters";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatTime,
  initials,
} from "@/shared/lib/format";
import { statusLabel, tr, useLocale } from "@/shared/lib/i18n";
import {
  isCompletedOrder,
  orderTotal,
  remainingBalance,
  SESSION_LABEL,
} from "@/features/orders/lib/orders";
import {
  ACTIVE_STATUSES,
  type Order,
  type OrderStatus,
} from "@/shared/types";
import {
  comparisonText,
  computeDueInvoices,
  computePaymentMethodStats,
  computeRevenueProjection,
  computeTrendSeries,
  ordersInPreviousPeriod,
  ordersInRange,
  type DashboardRangeKey,
  type TrendMode,
} from "@/features/ai/lib/ai";
import {
  AlertIcon,
  CheckIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  DownloadIcon,
  ExternalLinkIcon,
  PlusIcon,
  SparklesIcon,
} from "@/shared/components/icons";
import { AiSummaryPanel } from "@/features/ai/components/ai-summary-panel";
import { CategoryContribution } from "@/features/dashboard/components/category-contribution";
import { TrendChart } from "@/features/dashboard/components/trend-chart";
import { useOrders } from "@/features/orders/components/orders-provider";
import { StatusPill } from "@/features/orders/components/status-pill";

const STATUS_BAR_COLORS: Record<OrderStatus, string> = {
  DP: "bg-terracotta",
  Produksi: "bg-forest",
  Pelunasan: "bg-amber-500",
  "Siap Kirim": "bg-sky-500",
  Selesai: "bg-emerald-500",
};

const RANGE_OPTIONS: { key: DashboardRangeKey; label: string }[] = [
  { key: "session", label: "Sesi Aktif" },
  { key: 7, label: "7 Hari" },
  { key: 30, label: "30 Hari" },
  { key: 90, label: "90 Hari" },
];

type MetricCardProps = {
  label: string;
  value: string;
  icon: ReactNode;
  accent?: boolean;
  comparison?: string | null;
  units: number;
  avgValue: number;
};

function MetricCard({
  label,
  value,
  icon,
  accent,
  comparison,
  units,
  avgValue,
}: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
          {label}
        </p>
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${
            accent ? "bg-terracotta/10 text-terracotta" : "bg-cream text-forest"
          }`}
        >
          {icon}
        </span>
      </div>
      <p
        className={`mt-1.5 text-lg font-bold tracking-tight sm:text-xl ${
          accent ? "text-terracotta" : "text-forest"
        }`}
      >
        {value}
      </p>
      <div className="mt-1.5 space-y-0.5">
        {comparison ? (
          <p className="text-[10px] text-zinc-500">{comparison}</p>
        ) : null}
        <p className="text-[10px] text-zinc-500">
          Total unit produk: {formatNumber(units)}
        </p>
        <p className="text-[10px] text-zinc-500">
          Rata-rata nilai transaksi: {formatCurrency(avgValue)}
        </p>
      </div>
    </div>
  );
}

function ProjectionStat({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-forest-olive/20 bg-white px-3 py-2.5">
      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
        {label}
      </p>
      <p
        className={`mt-1 font-mono text-sm font-bold tracking-tight sm:text-base ${
          accent ? "text-forest-olive" : "text-forest"
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[9px] text-zinc-400">{hint}</p>
    </div>
  );
}

function RecentOrderRow({ order }: { order: Order }) {
  return (
    <li>
      <Link
        href={`/pelacakan/${order.id}`}
        className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-[#F4F0E8/70]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-[10px] font-bold text-forest">
          {initials(order.customerName)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-zinc-900">
            {order.customerName}
          </p>
          <p className="truncate text-[10px] text-zinc-400">
            {order.code} • {order.product} • {order.quantity} pcs
          </p>
        </div>
        <div className="hidden shrink-0 text-right sm:block">
          <p className="text-[11px] font-semibold text-zinc-800">
            {formatCurrency(orderTotal(order))}
          </p>
          <p className="text-[10px] text-zinc-400">
            {formatDate(order.createdAt)} • {formatTime(order.createdAt)}
          </p>
        </div>
        <StatusPill status={order.status} />
      </Link>
    </li>
  );
}

export function DashboardView() {
  const locale = useLocale();
  const { orders } = useOrders();
  const [range, setRange] = useState<DashboardRangeKey>("session");
  const [chartMode, setChartMode] = useState<TrendMode>("revenue");
  const [categoryMode, setCategoryMode] = useState<"share" | "type">("share");

  const [now] = useState(() => Date.now());

  const rangeOrders = useMemo(
    () => ordersInRange(orders, range, now),
    [orders, range, now],
  );
  const prevOrders = useMemo(
    () => ordersInPreviousPeriod(orders, range, now),
    [orders, range, now],
  );

  const activeOrders = useMemo(
    () => rangeOrders.filter((order) => !isCompletedOrder(order)),
    [rangeOrders],
  );
  const completedOrders = useMemo(
    () => rangeOrders.filter((order) => isCompletedOrder(order)),
    [rangeOrders],
  );

  const counts = useMemo(() => countByStatus(activeOrders), [activeOrders]);
  const recent = useMemo(() => {
    return [...activeOrders]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);
  }, [activeOrders]);

  const productionList = useMemo(() => {
    const production = new Map<string, { quantity: number; orders: number }>();
    for (const order of activeOrders) {
      if (order.status !== "DP" && order.status !== "Produksi") continue;
      const current = production.get(order.product) ?? {
        quantity: 0,
        orders: 0,
      };
      production.set(order.product, {
        quantity: current.quantity + order.quantity,
        orders: current.orders + 1,
      });
    }
    return [...production.entries()]
      .map(([product, value]) => ({ product, ...value }))
      .sort((a, b) => b.quantity - a.quantity);
  }, [activeOrders]);

  const dueInvoices = useMemo(
    () => computeDueInvoices(rangeOrders, now),
    [rangeOrders, now],
  );

  const paymentStats = useMemo(
    () => computePaymentMethodStats(rangeOrders),
    [rangeOrders],
  );

  const trend = useMemo(
    () => computeTrendSeries(rangeOrders, chartMode),
    [rangeOrders, chartMode],
  );

  const projection = useMemo(
    () => computeRevenueProjection(rangeOrders, prevOrders, range, now),
    [rangeOrders, prevOrders, range, now],
  );

  // Indikator KPI: total unit produk dan rata-rata nilai transaksi.
  const activeUnits = activeOrders.reduce(
    (sum, order) => sum + order.quantity,
    0,
  );
  const completedUnits = completedOrders.reduce(
    (sum, order) => sum + order.quantity,
    0,
  );
  const activeValue = activeOrders.reduce(
    (sum, order) => sum + orderTotal(order),
    0,
  );
  const completedValue = completedOrders.reduce(
    (sum, order) => sum + orderTotal(order),
    0,
  );
  const outstanding = activeOrders.reduce(
    (sum, order) => sum + remainingBalance(order),
    0,
  );
  const avgActiveValue =
    activeOrders.length > 0 ? activeValue / activeOrders.length : 0;
  const avgCompletedValue =
    completedOrders.length > 0 ? completedValue / completedOrders.length : 0;
  const outstandingValues = activeOrders.map((order) => remainingBalance(order));
  const avgOutstanding =
    outstandingValues.length > 0
      ? outstandingValues.reduce((sum, value) => sum + value, 0) /
        outstandingValues.length
      : 0;

  // Periode sebelumnya untuk perbandingan.
  const prevActiveCount = prevOrders.filter(
    (order) => !isCompletedOrder(order),
  ).length;
  const prevActiveValue = prevOrders
    .filter((order) => !isCompletedOrder(order))
    .reduce((sum, order) => sum + orderTotal(order), 0);
  const prevCompletedCount = prevOrders.filter((order) =>
    isCompletedOrder(order),
  ).length;
  const prevOutstanding = prevOrders
    .filter((order) => !isCompletedOrder(order))
    .reduce((sum, order) => sum + remainingBalance(order), 0);

  const comparisonActiveCount = comparisonText(
    activeOrders.length,
    prevActiveCount,
  );
  const comparisonActiveValue = comparisonText(activeValue, prevActiveValue);
  const comparisonOutstanding = comparisonText(outstanding, prevOutstanding);
  const comparisonCompletedCount = comparisonText(
    completedOrders.length,
    prevCompletedCount,
  );

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta">
            chiessewby • {SESSION_LABEL}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-forest sm:text-[28px]">
            Dashboard
          </h1>
          <p className="mt-1 max-w-xl text-sm text-zinc-500">
            {tr(
              locale,
              "Ringkasan pesanan, pembayaran, dan kesiapan produksi dalam satu tampilan.",
              "Orders, payments, and production readiness in one overview.",
            )}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/pesanan/baru"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-forest px-3.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-forest-700"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            {tr(locale, "Tambah pesanan", "Add order")}
          </Link>
          <Link
            href="/batch"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 text-[11px] font-semibold text-zinc-600 transition hover:border-forest/30 hover:text-forest"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            {tr(locale, "Kelola batch", "Manage batches")}
          </Link>
          <Link
            href="/form"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 text-[11px] font-semibold text-zinc-600 transition hover:border-forest/30 hover:text-forest"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
            {tr(locale, "Form publik", "Public form")}
          </Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {RANGE_OPTIONS.map((option) => {
          const active = range === option.key;
          return (
            <button
              key={String(option.key)}
              type="button"
              onClick={() => setRange(option.key)}
              className={`inline-flex h-9 items-center justify-center rounded-lg border px-3 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 ${
                active
                  ? "border-forest bg-forest text-white"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-forest/30 hover:text-forest"
              }`}
            >
              {option.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => exportOrdersCsv(rangeOrders, "kriyatrack-dashboard.csv")}
          disabled={rangeOrders.length === 0}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-[11px] font-semibold text-zinc-600 transition hover:border-forest/30 hover:text-forest disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
        >
          <DownloadIcon className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={tr(locale, "Pesanan aktif", "Active orders")}
          value={formatNumber(activeOrders.length)}
          icon={<ClipboardListIcon className="h-4 w-4" />}
          accent={activeOrders.length > 0}
          comparison={comparisonActiveCount}
          units={activeUnits}
          avgValue={avgActiveValue}
        />
        <MetricCard
          label={tr(locale, "Nilai pesanan aktif", "Active order value")}
          value={formatCurrency(activeValue)}
          icon={<CheckIcon className="h-4 w-4" />}
          comparison={comparisonActiveValue}
          units={activeUnits}
          avgValue={avgActiveValue}
        />
        <MetricCard
          label={tr(locale, "Sisa tagihan", "Outstanding balance")}
          value={formatCurrency(outstanding)}
          icon={<AlertIcon className="h-4 w-4" />}
          accent={outstanding > 0}
          comparison={comparisonOutstanding}
          units={activeUnits}
          avgValue={avgOutstanding}
        />
        <MetricCard
          label={tr(locale, "Pesanan selesai", "Completed orders")}
          value={formatNumber(completedOrders.length)}
          icon={<CheckIcon className="h-4 w-4" />}
          comparison={comparisonCompletedCount}
          units={completedUnits}
          avgValue={avgCompletedValue}
        />
      </div>

      <div className="mt-4">
        <AiSummaryPanel orders={rangeOrders} rangeKey={range} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-forest">
                  Analitik &amp; Proyeksi
                </h2>
                <p className="mt-0.5 text-[10px] text-zinc-400">
                  Tren penjualan, kontribusi kategori, dan proyeksi omzet.
                </p>
              </div>
              <div className="flex shrink-0 gap-1 rounded-lg border border-zinc-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setChartMode("revenue")}
                  className={`rounded-md px-2.5 py-1 text-[10px] font-semibold transition ${
                    chartMode === "revenue"
                      ? "bg-forest text-white"
                      : "text-zinc-500 hover:text-forest"
                  }`}
                >
                  Nominal
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode("units")}
                  className={`rounded-md px-2.5 py-1 text-[10px] font-semibold transition ${
                    chartMode === "units"
                      ? "bg-forest text-white"
                      : "text-zinc-500 hover:text-forest"
                  }`}
                >
                  Unit
                </button>
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-[#F4F0E8/70] p-3">
              <TrendChart
                labels={trend.labels}
                values={trend.values}
                mode={chartMode}
              />
            </div>

            <div className="mt-4">
              <div className="flex shrink-0 gap-1 rounded-lg border border-zinc-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setCategoryMode("share")}
                  className={`rounded-md px-2.5 py-1 text-[10px] font-semibold transition ${
                    categoryMode === "share"
                      ? "bg-forest text-white"
                      : "text-zinc-500 hover:text-forest"
                  }`}
                >
                  Porsi pendapatan
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryMode("type")}
                  className={`rounded-md px-2.5 py-1 text-[10px] font-semibold transition ${
                    categoryMode === "type"
                      ? "bg-forest text-white"
                      : "text-zinc-500 hover:text-forest"
                  }`}
                >
                  Reguler vs Custom
                </button>
              </div>
              <div className="mt-2 rounded-xl bg-[#F4F0E8/70] p-3">
                <CategoryContribution orders={rangeOrders} mode={categoryMode} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-forest-olive/25 bg-forest-olive/[0.06] p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-forest">
                  {tr(locale, "Proyeksi Omzet", "Revenue Projection")}
                </h2>
                <p className="mt-0.5 text-[10px] text-zinc-500">
                  {tr(
                    locale,
                    "Bagian dari Analitik & Proyeksi — dihitung dari data pesanan pada rentang terpilih.",
                    "Part of Analytics & Projection — calculated from orders in the selected range.",
                  )}
                </p>
              </div>
              <span className="rounded-full border border-forest-olive/25 bg-white px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-forest-olive">
                {tr(locale, "Lokal • tanpa API", "Local • no API")}
              </span>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <ProjectionStat
                label={tr(locale, "Rata-rata per hari", "Daily average")}
                value={formatCurrency(projection.dailyAverage)}
                hint={`${projection.daysAnalyzed} hari dianalisis`}
              />
              <ProjectionStat
                label={tr(locale, "Proyeksi 30 hari", "30-day projection")}
                value={formatCurrency(projection.projected30Days)}
                hint={tr(locale, "Berdasarkan laju saat ini", "At current run rate")}
                accent
              />
              <ProjectionStat
                label={tr(locale, "Potensi + tagihan", "Potential + unpaid")}
                value={formatCurrency(projection.potentialTotal)}
                hint={`${tr(locale, "Sisa tagihan", "Unpaid")}: ${formatCurrency(projection.outstanding)}`}
              />
            </div>

            <p className="mt-3 text-[10px] leading-relaxed text-zinc-500">
              {projection.note}
              {projection.growthText
                ? ` ${projection.growthText} (laju harian).`
                : ""}
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-forest">
                  {tr(locale, "Pesanan terbaru", "Recent orders")}
                </h2>
                <p className="mt-0.5 text-[10px] text-zinc-400">
                  {tr(
                    locale,
                    "5 pesanan aktif yang paling baru masuk.",
                    "5 most recent active orders.",
                  )}
                </p>
              </div>
              <Link
                href="/pesanan"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest hover:underline"
              >
                {tr(locale, "Lihat semua", "View all")}
                <ChevronRightIcon className="h-3 w-3" />
              </Link>
            </div>

            {recent.length > 0 ? (
              <ul className="mt-2 divide-y divide-zinc-100">
                {recent.map((order) => (
                  <RecentOrderRow key={order.id} order={order} />
                ))}
              </ul>
            ) : (
              <p className="mt-6 rounded-xl border border-dashed border-zinc-200 px-3 py-6 text-center text-[11px] text-zinc-400">
                Belum ada pesanan aktif. Tambahkan pesanan atau bagikan form
                publik.
              </p>
            )}

            <div className="mt-4 rounded-xl bg-[#F4F0E8/70] px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                  Sebaran status
                </p>
                <span className="text-[10px] text-zinc-400">
                  {activeOrders.length} aktif
                </span>
              </div>
              <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-white">
                {ACTIVE_STATUSES.map((status) => {
                  const count = counts.get(status) ?? 0;
                  if (count === 0 || activeOrders.length === 0) return null;
                  return (
                    <span
                      key={status}
                      className={STATUS_BAR_COLORS[status]}
                      style={{
                        width: `${(count / activeOrders.length) * 100}%`,
                      }}
                      title={`${status}: ${count}`}
                    />
                  );
                })}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-zinc-500">
                {ACTIVE_STATUSES.map((status) => (
                  <span key={status} className="inline-flex items-center gap-1">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${STATUS_BAR_COLORS[status]}`}
                    />
                    {statusLabel(status, locale)} {counts.get(status) ?? 0}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-forest">
                  Tagihan jatuh tempo
                </h2>
                <p className="mt-0.5 text-[10px] text-zinc-400">
                  Pesanan aktif berjalan dengan sisa tagihan, terurut dari
                  yang tertunggak paling lama.
                </p>
              </div>
            </div>

            {dueInvoices.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {dueInvoices.slice(0, 4).map((item) => (
                  <li
                    key={item.order.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-amber-900">
                        {item.order.customerName}
                      </p>
                      <p className="text-[10px] text-amber-700">
                        {item.order.code}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[11px] font-semibold text-amber-900">
                        {formatCurrency(item.remaining)}
                      </p>
                      <p className="text-[10px] text-amber-700">
                        {item.days} hari menunggu
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-[11px] font-semibold text-emerald-800">
                <CheckIcon className="h-4 w-4 shrink-0" />
                Semua tagihan sudah lunas.
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <h2 className="text-sm font-semibold text-forest">
              {tr(locale, "Kesiapan produksi", "Production readiness")}
            </h2>
            <p className="mt-0.5 text-[10px] text-zinc-400">
              {tr(
                locale,
                "Total pcs dari pesanan berstatus DP dan Produksi.",
                "Total pcs from orders in DP and Production.",
              )}
            </p>

            {productionList.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {productionList.slice(0, 5).map((item) => (
                  <li
                    key={item.product}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium text-zinc-800">
                        {item.product}
                      </p>
                      <p className="text-[10px] text-zinc-400">
                        {item.orders} pesanan
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-cream px-2 py-0.5 font-mono text-[10px] font-bold text-forest">
                      {item.quantity} pcs
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-[11px] text-zinc-400">
                Belum ada antrean produksi.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <h2 className="text-sm font-semibold text-forest">
              {tr(locale, "Metode pembayaran teratas", "Top payment methods")}
            </h2>
            <p className="mt-0.5 text-[10px] text-zinc-400">
              Cara pembayaran paling sering tercatat pada data aktif.
            </p>

            {paymentStats.slice(0, 3).map((stat) => (
              <div
                key={stat.method}
                className="mt-3 flex items-center justify-between gap-3"
              >
                <p className="truncate text-[11px] font-medium text-zinc-800">
                  {stat.method}
                </p>
                <span className="shrink-0 rounded-lg bg-cream px-2 py-0.5 font-mono text-[10px] font-bold text-forest">
                  {stat.count} pesanan
                </span>
              </div>
            ))}
            {paymentStats.length === 0 ? (
              <p className="mt-4 text-[11px] text-zinc-400">Belum ada data.</p>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
