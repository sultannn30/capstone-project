import Image from "next/image";
import {
  PREVIEW_METRICS,
  PREVIEW_ORDERS,
  PREVIEW_SIDEBAR_ITEMS,
} from "@/features/auth/lib/constants";

export function DashboardPreview() {
  return (
    <section
      aria-hidden="true"
      className="pointer-events-none relative hidden overflow-hidden bg-gradient-to-br from-[#526B78] via-[#263A50] to-[#1E2E40] select-none lg:flex lg:items-center lg:justify-end"
    >
      <div className="relative ml-12 w-full max-w-[680px] translate-x-6">
        <div className="absolute -top-5 left-6 right-0 h-10 rounded-t-2xl bg-white/15" />
        <div className="absolute -top-2.5 left-3 right-0 h-10 rounded-t-2xl bg-white/25" />

        <div className="relative grid grid-cols-12 overflow-hidden rounded-l-2xl bg-white shadow-2xl">
          {/* Navy Sidebar matching brand */}
          <div className="col-span-4 flex flex-col justify-between bg-[#263A50] p-4 text-white">
            <div>
              <div className="flex items-center gap-2">
                <div className="relative h-6 w-6 overflow-hidden rounded-md bg-[#F4F0E8]">
                  <Image
                    src="/kriyatrack-k-logo.png"
                    alt="KriyaTrack"
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="text-xs font-semibold tracking-tight">
                  KriyaTrack
                </span>
              </div>

              <div className="mt-6 space-y-1 text-[11px]">
                {PREVIEW_SIDEBAR_ITEMS.map((item) => (
                  <div
                    key={item}
                    className={`rounded-md px-2.5 py-1.5 ${
                      item === "Pesanan PO"
                        ? "bg-white/15 font-medium text-white"
                        : "text-white/65"
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Notifications + Profile */}
            <div className="mt-14 space-y-3.5 pt-3">
              <div className="flex items-center gap-2.5 px-1 text-[11px] text-white/75">
                <span className="relative inline-flex">
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                    />
                  </svg>
                  <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-[#D6B978]" />
                </span>
                <span>Notifikasi</span>
              </div>

              <div className="flex items-center gap-2.5 px-0.5">
                <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full bg-[#F4F0E8] ring-1 ring-white/25">
                  <Image
                    src="/kriyatrack-k-logo.png"
                    alt="Cutie Manurung"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold text-white">
                    Cutie Manurung
                  </p>
                  <p className="truncate text-[9px] text-white/60">
                    cutie@chiessewby.com
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Preview Area */}
          <div className="col-span-8 bg-[#F4F0E8] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-zinc-900">
                  Pesanan PO &bull; KriyaTrack
                </p>
                <p className="text-[10px] text-zinc-500">
                  Rekap custom &amp; progres pembayaran
                </p>
              </div>
              <span className="rounded-md bg-[#263A50] px-2.5 py-1 text-[10px] font-medium text-white">
                + Tambah PO
              </span>
            </div>

            {/* Search & Filter Row */}
            <div className="mt-3 flex items-center gap-2">
              <div className="flex h-7 flex-1 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-[10px] text-zinc-400">
                <svg
                  className="h-3 w-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span>Cari pelanggan / produk...</span>
              </div>
              <div className="flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-[10px] text-zinc-600">
                <svg
                  className="h-3 w-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 6h18M7 12h10M10 18h4" />
                </svg>
                <span>Filter</span>
              </div>
            </div>

            {/* Mini KPI Strip */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {PREVIEW_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-lg border border-zinc-200/80 bg-white px-2.5 py-2"
                >
                  <p className="text-[9px] text-zinc-400">{metric.label}</p>
                  <p
                    className={`mt-0.5 text-xs font-semibold ${
                      "highlight" in metric && metric.highlight
                        ? "text-[#263A50]"
                        : "text-zinc-900"
                    }`}
                  >
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>

            {/* PO Cards with Payment Progress */}
            <div className="mt-3 space-y-2">
              {PREVIEW_ORDERS.map((order) => (
                <div
                  key={order.code}
                  className="rounded-lg border border-zinc-200/80 bg-white px-3 py-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-zinc-900">
                        <span className="mr-1.5 font-mono text-[10px] font-normal text-zinc-400">
                          {order.code}
                        </span>
                        {order.name}
                      </p>
                      <p className="truncate text-[10px] text-zinc-500">
                        {order.spec}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-medium ring-1 ${order.statusStyle}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Mini Payment Progress Bar */}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className={`h-full rounded-full ${
                          order.paidPct === 100
                            ? "bg-emerald-600"
                            : "bg-[#D6B978]"
                        }`}
                        style={{ width: `${order.paidPct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-medium text-zinc-400">
                      {order.paidLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

