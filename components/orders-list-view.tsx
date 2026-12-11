"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  isFullyPaid,
  orderTotal,
  remainingBalance,
  SESSION_LABEL,
} from "@/lib/orders";
import { formatCurrency, initials } from "@/lib/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { CloseIcon, PlusIcon, SearchIcon } from "./icons";
import { useOrders } from "./orders-provider";
import { StatusPill } from "./status-pill";

type Filter = "Semua" | OrderStatus;

const FILTERS: Filter[] = ["Semua", ...ORDER_STATUSES];

function StatCard({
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
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)]">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
        {label}
      </p>
      <p
        className={`mt-1.5 text-lg font-bold tracking-tight sm:text-xl ${
          accent ? "text-terracotta" : "text-forest"
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-zinc-400">{hint}</p>
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const total = orderTotal(order);
  const remaining = remainingBalance(order);
  const paidPct = total > 0 ? Math.min(Math.round((order.dp / total) * 100), 100) : 0;

  return (
    <Link
      href={`/pelacakan/${order.id}`}
      aria-label={`Lihat detail pesanan ${order.code} milik ${order.customerName}`}
      className="group flex flex-col rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] transition hover:-translate-y-0.5 hover:border-forest/25 hover:shadow-[0_10px_30px_-16px_rgba(27,54,38,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-[11px] font-bold text-forest">
            {initials(order.customerName)}
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-wide text-zinc-400">
              {order.code}
            </p>
            <p className="truncate text-sm font-semibold text-zinc-900">
              {order.customerName}
            </p>
            <p className="truncate text-[11px] text-zinc-500">
              {order.product}
              {order.variant ? ` • ${order.variant}` : ""}
            </p>
          </div>
        </div>
        <StatusPill status={order.status} />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#FAF8F3] px-3 py-2.5">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-wide text-zinc-400">
            Total
          </p>
          <p className="mt-0.5 truncate text-[11px] font-semibold text-zinc-800">
            {formatCurrency(total)}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-medium uppercase tracking-wide text-zinc-400">
            Terbayar
          </p>
          <p className="mt-0.5 truncate text-[11px] font-semibold text-zinc-800">
            {formatCurrency(order.dp)}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-medium uppercase tracking-wide text-zinc-400">
            Sisa
          </p>
          <p
            className={`mt-0.5 truncate text-[11px] font-semibold ${
              remaining === 0 ? "text-emerald-700" : "text-terracotta"
            }`}
          >
            {formatCurrency(remaining)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
          <div
            className={`h-full rounded-full ${
              isFullyPaid(order) ? "bg-emerald-500" : "bg-terracotta"
            }`}
            style={{ width: `${paidPct}%` }}
          />
        </div>
        <span className="text-[10px] font-medium text-zinc-400">
          {paidPct}% terbayar
        </span>
      </div>
    </Link>
  );
}

export function OrdersListView() {
  const { orders } = useOrders();
  const [filter, setFilter] = useState<Filter>("Semua");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    return {
      active: orders.filter((order) => order.status !== "Siap Kirim").length,
      totalValue: orders.reduce((sum, order) => sum + orderTotal(order), 0),
      outstanding: orders.reduce((sum, order) => sum + remainingBalance(order), 0),
      ready: orders.filter((order) => order.status === "Siap Kirim").length,
    };
  }, [orders]);

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([["Semua", orders.length]]);
    for (const status of ORDER_STATUSES) {
      map.set(status, orders.filter((order) => order.status === status).length);
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return [...orders]
      .filter((order) => filter === "Semua" || order.status === filter)
      .filter((order) => {
        if (!needle) return true;
        return (
          order.customerName.toLowerCase().includes(needle) ||
          order.product.toLowerCase().includes(needle) ||
          order.code.toLowerCase().includes(needle)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [orders, filter, query]);

  function resetFilters() {
    setFilter("Semua");
    setQuery("");
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta">
            chiessewby • Sesi Open PO
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-forest sm:text-[28px]">
            Pesanan PO
          </h1>
          <p className="mt-1 max-w-xl text-sm text-zinc-500">
            Pantau seluruh pesanan pada {SESSION_LABEL} beserta progres
            pembayaran dan produksinya.
          </p>
        </div>
        <Link
          href="/pesanan/baru"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2"
        >
          <PlusIcon className="h-4 w-4" />
          Tambah PO
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="PO aktif"
          value={String(stats.active)}
          hint="Belum siap kirim"
        />
        <StatCard
          label="Nilai PO"
          value={formatCurrency(stats.totalValue)}
          hint={`${orders.length} pesanan tercatat`}
        />
        <StatCard
          label="Sisa tagihan"
          value={formatCurrency(stats.outstanding)}
          hint="Total pelunasan berjalan"
          accent
        />
        <StatCard
          label="Siap kirim"
          value={String(stats.ready)}
          hint="Sudah lunas"
        />
      </div>

      <div className="mt-5 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <label htmlFor="order-search" className="sr-only">
              Cari nama pelanggan
            </label>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="order-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama pelanggan, produk, atau kode PO..."
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-wrap lg:justify-end lg:overflow-visible lg:pb-0">
            {FILTERS.map((item) => {
              const active = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  aria-pressed={active}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/30 ${
                    active
                      ? "bg-forest text-white shadow-sm"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70"
                  }`}
                >
                  {item}
                  <span
                    className={`rounded-full px-1.5 text-[10px] ${
                      active ? "bg-white/15 text-white/80" : "bg-white text-zinc-400"
                    }`}
                  >
                    {counts.get(item) ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 px-0.5">
        <p className="text-[11px] text-zinc-400">
          Menampilkan{" "}
          <span className="font-semibold text-zinc-600">{filtered.length}</span>{" "}
          dari {orders.length} pesanan
          {query.trim() ? ` untuk pencarian “${query.trim()}”` : ""}
        </p>
        {(filter !== "Semua" || query.trim()) && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[11px] font-semibold text-forest underline-offset-2 hover:underline"
          >
            Reset filter
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {filtered.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-forest">
            <SearchIcon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-sm font-semibold text-zinc-800">
            Tidak ada pesanan yang cocok
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
            {query.trim()
              ? `Pencarian “${query.trim()}” tidak menemukan pesanan pada filter ${
                  filter === "Semua" ? "Semua" : filter
                }. Coba kata kunci lain atau reset filter.`
              : `Belum ada pesanan dengan status ${filter}. Semua pesanan tetap dapat dilihat pada filter Semua.`}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-forest px-3.5 text-xs font-semibold text-white transition hover:bg-forest-700"
          >
            Tampilkan semua pesanan
          </button>
        </div>
      )}
    </div>
  );
}
