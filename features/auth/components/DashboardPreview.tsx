import Image from "next/image";
import {
  PREVIEW_METRICS,
  PREVIEW_ORDERS,
  PREVIEW_SIDEBAR_ITEMS,
} from "@/features/auth/lib/constants";
import {
  BellIcon,
  ChartIcon,
  ClipboardListIcon,
  HomeIcon,
  SettingsIcon,
  SparklesIcon,
} from "@/shared/components/icons";

const PREVIEW_ICONS: Record<string, typeof HomeIcon> = {
  Dashboard: HomeIcon,
  "Pesanan PO": ClipboardListIcon,
  "Form & Batch": SparklesIcon,
  Prediksi: ChartIcon,
  Pengaturan: SettingsIcon,
};

export function DashboardPreview() {
  return (
    <section
      aria-hidden="true"
      className="pointer-events-none relative hidden min-h-screen overflow-hidden bg-[#172331] select-none lg:flex lg:items-center"
    >
      {/* Latar berlapis */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_10%,rgba(214,185,120,0.26),transparent_34%),radial-gradient(circle_at_82%_80%,rgba(82,107,120,0.85),transparent_54%),linear-gradient(135deg,#314b62_0%,#22364b_46%,#16222f_100%)]" />
      <div className="login-grid-dots absolute inset-0 opacity-70" />
      <div className="absolute -left-24 top-24 h-72 w-72 rounded-full border border-white/10" />
      <div className="absolute -left-8 top-40 h-44 w-44 rounded-full border border-[#D6B978]/20" />
      <div className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#D6B978]/10 blur-3xl" />
      <div className="absolute right-10 top-10 h-1.5 w-1.5 rounded-full bg-[#D6B978]/80 shadow-[0_0_18px_6px_rgba(214,185,120,0.45)]" />
      <div className="absolute bottom-24 left-16 h-1 w-1 rounded-full bg-white/50" />

      <div className="relative z-10 w-full pl-10 pr-6 xl:pl-14 xl:pr-10">
        {/* Caption */}
        <div
          className="login-rise mb-5 flex items-center gap-3 text-white/70"
          style={{ animationDelay: "140ms" }}
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#F0DCAE] ring-1 ring-white/15 backdrop-blur">
            <SparklesIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D6B978]">
              Ruang kerja KriyaTrack
            </p>
            <p className="mt-0.5 max-w-[310px] text-[11px] text-white/60">
              Satu dashboard untuk pesanan, pelunasan, dan prediksi penjualan.
            </p>
          </div>
        </div>

        {/* Scene */}
        <div
          className="login-rise relative ml-auto w-full max-w-[680px]"
          style={{ animationDelay: "220ms" }}
        >
          <div className="relative lg:rotate-[-1.25deg]">
            {/* Floating chip: AI insight */}
            <div className="login-float-delayed absolute -top-4 right-2 z-30 flex items-center gap-2 rounded-full border border-[#D6B978]/40 bg-[#263A50]/95 px-3 py-1.5 text-[9px] font-semibold text-[#F4F0E8] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.75)] backdrop-blur-md">
              <SparklesIcon className="h-3 w-3 text-[#D6B978]" />
              AI Insight · 3 PO perlu perhatian
            </div>

            {/* Floating chip: pembayaran */}
            <div className="login-float absolute -left-4 bottom-16 z-30 flex items-center gap-2.5 rounded-2xl border border-white/70 bg-white/95 px-3.5 py-2.5 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.6)] backdrop-blur">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
                </svg>
              </span>
              <div>
                <p className="text-[10px] font-semibold text-[#263A50]">Pembayaran terverifikasi</p>
                <p className="mt-0.5 text-[9px] text-zinc-500">DP & pelunasan tercatat otomatis</p>
              </div>
            </div>

            {/* Window frame */}
            <div className="relative overflow-hidden rounded-[22px] border border-white/25 bg-white/15 p-1.5 shadow-[0_50px_110px_-35px_rgba(0,0,0,0.8)] backdrop-blur-md">
              <div className="overflow-hidden rounded-[17px] bg-white">
                {/* Browser chrome */}
                <div className="flex items-center gap-2 border-b border-zinc-200/80 bg-[#F4F0E8] px-4 py-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#E3A39A]" />
                  <span className="h-2 w-2 rounded-full bg-[#E4C47F]" />
                  <span className="h-2 w-2 rounded-full bg-[#99C3A9]" />
                  <div className="mx-auto flex h-5 w-52 items-center justify-center gap-1 rounded-md bg-white/85 text-[8px] font-medium text-zinc-400 ring-1 ring-zinc-200/80">
                    <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                      <rect x="5" y="10" width="14" height="10" rx="2" />
                      <path d="M8 10V7.5a4 4 0 118 0V10" />
                    </svg>
                    app.kriyatrack.id/pesanan
                  </div>
                  <span className="w-7" />
                </div>

                <div className="grid grid-cols-12">
                  {/* Sidebar */}
                  <div className="col-span-4 flex flex-col bg-[linear-gradient(180deg,#2B4259_0%,#203246_55%,#192838_100%)] p-4 text-white">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg bg-[#F4F0E8] ring-1 ring-white/20">
                          <Image
                            src="/kriyatrack-k-logo-nobg.png"
                            alt=""
                            fill
                            sizes="28px"
                            className="object-contain p-0.5"
                          />
                        </div>
                        <div>
                          <span className="block text-[11px] font-bold tracking-tight">KriyaTrack</span>
                          <span className="block text-[7px] font-semibold uppercase tracking-[0.18em] text-white/40">
                            Manajemen PO
                          </span>
                        </div>
                      </div>

                      <p className="mt-5 px-1.5 text-[7.5px] font-bold uppercase tracking-[0.2em] text-white/30">
                        Menu utama
                      </p>
                      <div className="mt-2 space-y-1 text-[10px]">
                        {PREVIEW_SIDEBAR_ITEMS.map((item) => {
                          const Icon = PREVIEW_ICONS[item] ?? ClipboardListIcon;
                          const active = item === "Pesanan PO";
                          return (
                            <div
                              key={item}
                              className={`relative flex items-center gap-2 rounded-lg px-2 py-1.5 ${
                                active
                                  ? "bg-white/12 font-semibold text-white ring-1 ring-white/10"
                                  : "text-white/55"
                              }`}
                            >
                              {active && (
                                <span className="absolute left-0 top-1/2 h-3 w-[2px] -translate-y-1/2 rounded-full bg-[#D6B978]" />
                              )}
                              <Icon
                                className={`h-3 w-3 shrink-0 ${
                                  active ? "text-[#F0DCAE]" : "text-white/40"
                                }`}
                              />
                              {item}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-auto space-y-3 pt-5">
                      <div className="flex items-center gap-2 px-1 text-[10px] text-white/70">
                        <span className="relative inline-flex">
                          <BellIcon className="h-3.5 w-3.5" />
                          <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#D6B978] ring-2 ring-[#203246]" />
                        </span>
                        <span>Notifikasi</span>
                        <span className="ml-auto rounded-full bg-white/10 px-1.5 py-0.5 text-[8px] font-semibold text-[#F0DCAE]">
                          3
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] p-2">
                        <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full bg-[#F4F0E8] ring-1 ring-white/20">
                          <Image
                            src="/kriyatrack-k-logo-nobg.png"
                            alt=""
                            fill
                            sizes="28px"
                            className="object-contain p-0.5"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[10px] font-semibold text-white">KriyaTrack</p>
                          <p className="truncate text-[8px] text-white/55">Manajemen Pre-Order</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Main preview area */}
                  <div className="col-span-8 bg-[#F4F0E8] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[12px] font-bold text-zinc-900">
                          Pesanan PO <span className="font-normal text-zinc-400">· KriyaTrack</span>
                        </p>
                        <p className="mt-0.5 text-[9px] text-zinc-500">
                          Rekap custom &amp; progres pembayaran
                        </p>
                      </div>
                      <span className="rounded-lg bg-[#263A50] px-2.5 py-1.5 text-[9px] font-semibold text-white shadow-sm">
                        + Tambah PO
                      </span>
                    </div>

                    {/* Search & filter */}
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex h-7 flex-1 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-[9px] text-zinc-400 shadow-sm">
                        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <circle cx="11" cy="11" r="8" />
                          <path d="m21 21-4.3-4.3" />
                        </svg>
                        <span>Cari pelanggan / produk...</span>
                      </div>
                      <div className="flex h-7 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-[9px] text-zinc-600 shadow-sm">
                        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M3 6h18M7 12h10M10 18h4" />
                        </svg>
                        <span>Filter</span>
                      </div>
                    </div>

                    {/* KPI strip */}
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {PREVIEW_METRICS.map((metric) => (
                        <div
                          key={metric.label}
                          className="rounded-xl border border-zinc-200/80 bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
                        >
                          <p className="text-[8px] font-medium text-zinc-400">{metric.label}</p>
                          <p
                            className={`mt-0.5 text-[11px] font-bold ${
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

                    {/* Order cards */}
                    <div className="mt-3 space-y-2">
                      {PREVIEW_ORDERS.map((order) => (
                        <div
                          key={order.code}
                          className="rounded-xl border border-zinc-200/80 bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-[10px] font-semibold text-zinc-900">
                                <span className="mr-1.5 font-mono text-[9px] font-normal text-zinc-400">
                                  {order.code}
                                </span>
                                {order.name}
                              </p>
                              <p className="mt-0.5 truncate text-[9px] text-zinc-500">{order.spec}</p>
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[8px] font-semibold ring-1 ${order.statusStyle}`}
                            >
                              {order.status}
                            </span>
                          </div>

                          <div className="mt-2 flex items-center gap-2">
                            <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-100">
                              <div
                                className={`h-full rounded-full ${
                                  order.paidPct === 100 ? "bg-emerald-500" : "bg-[#D6B978]"
                                }`}
                                style={{ width: `${order.paidPct}%` }}
                              />
                            </div>
                            <span className="text-[8px] font-semibold text-zinc-400">
                              {order.paidLabel}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
