"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { buildOrderAlerts, type AlertSeverity } from "@/lib/alerts";
import { countByStatus } from "@/lib/filters";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatTime,
  initials,
} from "@/lib/format";
import {
  isCompletedOrder,
  orderTotal,
  remainingBalance,
  SESSION_LABEL,
} from "@/lib/orders";
import {
  ACTIVE_STATUSES,
  type Order,
  type OrderStatus,
} from "@/lib/types";
import {
  AlertIcon,
  BellIcon,
  CheckIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  ExternalLinkIcon,
  PlusIcon,
  SparklesIcon,
} from "./icons";
import { useOrders } from "./orders-provider";
import { StatusPill } from "./status-pill";

const SEVERITY_STYLES: Record<
  AlertSeverity,
  { label: string; className: string }
> = {
  critical: {
    label: "Kritis",
    className: "border-red-200 bg-red-50 text-red-800",
  },
  warning: {
    label: "Peringatan",
    className: "border-amber-200 bg-amber-50 text-amber-900",
  },
  info: {
    label: "Info",
    className: "border-sky-200 bg-sky-50 text-sky-800",
  },
};

const STATUS_BAR_COLORS: Record<OrderStatus, string> = {
  DP: "bg-terracotta",
  Produksi: "bg-forest",
  Pelunasan: "bg-amber-500",
  "Siap Kirim": "bg-sky-500",
  Selesai: "bg-emerald-500",
};

function Metric({
  label,
  value,
  hint,
  accent,
  icon,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
  icon: ReactNode;
}) {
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
      <p className="mt-0.5 text-[10px] text-zinc-400">{hint}</p>
    </div>
  );
}

function RecentOrderRow({ order }: { order: Order }) {
  return (
    <li>
      <Link
        href={`/pelacakan/${order.id}`}
        className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-[#FAF8F3]"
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
  const { orders } = useOrders();

  const snapshot = useMemo(() => {
    const active = orders.filter((order) => !isCompletedOrder(order));
    const completed = orders.filter((order) => isCompletedOrder(order));
    const alerts = buildOrderAlerts(orders);
    const counts = countByStatus(active);

    const activeValue = active.reduce((sum, order) => sum + orderTotal(order), 0);
    const outstanding = active.reduce(
      (sum, order) => sum + remainingBalance(order),
      0,
    );
    const completedValue = completed.reduce(
      (sum, order) => sum + orderTotal(order),
      0,
    );

    const recent = [...active]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);

    const production = new Map<string, { quantity: number; orders: number }>();
    for (const order of active) {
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

    const productionList = [...production.entries()]
      .map(([product, value]) => ({ product, ...value }))
      .sort((a, b) => b.quantity - a.quantity);

    return {
      active,
      completed,
      alerts,
      counts,
      activeValue,
      outstanding,
      completedValue,
      recent,
      productionList,
    };
  }, [orders]);

  const criticalCount = snapshot.alerts.filter(
    (alert) => alert.severity === "critical",
  ).length;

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
            Ringkasan pesanan, pembayaran, dan kesiapan produksi dalam satu
            tampilan.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/pesanan/baru"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-forest px-3.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-forest-700"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Tambah pesanan
          </Link>
          <Link
            href="/batch"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 text-[11px] font-semibold text-zinc-600 transition hover:border-forest/30 hover:text-forest"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            Kelola batch
          </Link>
          <Link
            href="/form"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 text-[11px] font-semibold text-zinc-600 transition hover:border-forest/30 hover:text-forest"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
            Form publik
          </Link>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="Pesanan aktif"
          value={formatNumber(snapshot.active.length)}
          hint={
            criticalCount > 0
              ? `${criticalCount} pesanan kritis perlu ditangani`
              : "Tidak ada pesanan kritis"
          }
          accent={criticalCount > 0}
          icon={<ClipboardListIcon className="h-4 w-4" />}
        />
        <Metric
          label="Nilai pesanan aktif"
          value={formatCurrency(snapshot.activeValue)}
          hint="Total nilai seluruh pesanan berjalan"
          icon={<CheckIcon className="h-4 w-4" />}
        />
        <Metric
          label="Sisa tagihan"
          value={formatCurrency(snapshot.outstanding)}
          hint="Belum dibayar pelanggan"
          accent={snapshot.outstanding > 0}
          icon={<AlertIcon className="h-4 w-4" />}
        />
        <Metric
          label="Pesanan selesai"
          value={formatNumber(snapshot.completed.length)}
          hint={`Omzet selesai ${formatCurrency(snapshot.completedValue)}`}
          icon={<CheckIcon className="h-4 w-4" />}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-forest">
                Pesanan terbaru
              </h2>
              <p className="mt-0.5 text-[10px] text-zinc-400">
                5 pesanan aktif yang paling baru masuk.
              </p>
            </div>
            <Link
              href="/pesanan"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest hover:underline"
            >
              Lihat semua
              <ChevronRightIcon className="h-3 w-3" />
            </Link>
          </div>

          {snapshot.recent.length > 0 ? (
            <ul className="mt-2 divide-y divide-zinc-100">
              {snapshot.recent.map((order) => (
                <RecentOrderRow key={order.id} order={order} />
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-xl border border-dashed border-zinc-200 px-3 py-6 text-center text-[11px] text-zinc-400">
              Belum ada pesanan aktif. Tambahkan pesanan atau bagikan form
              publik.
            </p>
          )}

          <div className="mt-4 rounded-xl bg-[#FAF8F3] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                Sebaran status
              </p>
              <span className="text-[10px] text-zinc-400">
                {snapshot.active.length} aktif
              </span>
            </div>
            <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-white">
              {ACTIVE_STATUSES.map((status) => {
                const count = snapshot.counts.get(status) ?? 0;
                if (count === 0 || snapshot.active.length === 0) return null;
                return (
                  <span
                    key={status}
                    className={STATUS_BAR_COLORS[status]}
                    style={{
                      width: `${(count / snapshot.active.length) * 100}%`,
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
                  {status} {snapshot.counts.get(status) ?? 0}
                </span>
              ))}
            </div>
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-forest">
                  Perlu perhatian
                </h2>
                <p className="mt-0.5 text-[10px] text-zinc-400">
                  Dihitung otomatis dari umur dan pembayaran pesanan.
                </p>
              </div>
              <Link
                href="/alert"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest hover:underline"
              >
                Semua alert
                <ChevronRightIcon className="h-3 w-3" />
              </Link>
            </div>

            {snapshot.alerts.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {snapshot.alerts.slice(0, 4).map((alert) => {
                  const style = SEVERITY_STYLES[alert.severity];
                  return (
                    <li key={alert.id}>
                      <Link
                        href={alert.actionHref}
                        className={`block rounded-xl border px-3 py-2 transition hover:brightness-[0.98] ${style.className}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <BellIcon className="h-3 w-3 shrink-0" />
                          <p className="text-[11px] font-semibold">
                            {alert.customerName}
                          </p>
                          <span className="ml-auto rounded-full bg-white/70 px-1.5 py-0.5 text-[9px] font-semibold">
                            {style.label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] leading-relaxed opacity-80">
                          {alert.title} • {alert.orderCode}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-[11px] font-semibold text-emerald-800">
                <CheckIcon className="h-4 w-4 shrink-0" />
                Semua pesanan aktif terpantau aman.
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <h2 className="text-sm font-semibold text-forest">
              Kesiapan produksi
            </h2>
            <p className="mt-0.5 text-[10px] text-zinc-400">
              Total pcs dari pesanan berstatus DP dan Produksi.
            </p>

            {snapshot.productionList.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {snapshot.productionList.slice(0, 5).map((item) => (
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
        </div>
      </div>
    </div>
  );
}
