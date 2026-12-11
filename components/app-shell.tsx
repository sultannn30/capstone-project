"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { endSession } from "@/lib/session";
import {
  ChartIcon,
  ClipboardListIcon,
  CloseIcon,
  LogoutIcon,
  MenuIcon,
  PlusIcon,
  RouteIcon,
} from "./icons";
import { useOrders } from "./orders-provider";

type NavItem = {
  href: string;
  label: string;
  hint: string;
  icon: (props: { className?: string }) => ReactNode;
  isActive: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/pesanan",
    label: "Pesanan PO",
    hint: "Daftar & filter",
    icon: ClipboardListIcon,
    isActive: (pathname) => pathname === "/pesanan",
  },
  {
    href: "/pesanan/baru",
    label: "Input Pesanan",
    hint: "Buat PO baru",
    icon: PlusIcon,
    isActive: (pathname) => pathname === "/pesanan/baru",
  },
  {
    href: "/pelacakan",
    label: "Pelacakan Status",
    hint: "Progres & pelunasan",
    icon: RouteIcon,
    isActive: (pathname) => pathname.startsWith("/pelacakan"),
  },
  {
    href: "/prediksi",
    label: "Prediksi Omzet",
    hint: "Proyeksi pendapatan",
    icon: ChartIcon,
    isActive: (pathname) => pathname.startsWith("/prediksi"),
  },
];

type SidebarContentProps = {
  pathname: string;
  ordersCount: number;
  onNavigate: () => void;
  onLogout: () => void;
};

function SidebarContent({
  pathname,
  ordersCount,
  onNavigate,
  onLogout,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-5">
        <Link
          href="/pesanan"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl pr-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream shadow-sm">
            <Image
              src="/kriyatrack-k-logo.png"
              alt="KriyaTrack"
              width={30}
              height={30}
              className="h-[26px] w-[26px] object-contain"
            />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-bold tracking-tight text-white">
              KriyaTrack
            </span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-white/45">
              Manajemen PO
            </span>
          </span>
        </Link>
      </div>

      <nav aria-label="Menu utama" className="mt-7 px-3">
        <p className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/40">
          Menu utama
        </p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = item.isActive(pathname);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    active
                      ? "bg-white/10 font-semibold text-white ring-1 ring-white/10"
                      : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-terracotta" />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      active ? "text-cream" : "text-white/50"
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block leading-tight">{item.label}</span>
                    <span
                      className={`block text-[10px] leading-tight ${
                        active ? "text-white/55" : "text-white/35"
                      }`}
                    >
                      {item.hint}
                    </span>
                  </span>
                  {item.href === "/pesanan" && ordersCount > 0 && (
                    <span className="rounded-full bg-cream/15 px-1.5 py-0.5 text-[10px] font-semibold text-cream">
                      {ordersCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto">
        <div className="mx-3 mb-3 rounded-2xl border border-terracotta/30 bg-terracotta/10 p-3">
          <div className="flex items-center gap-2.5">
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-white/20">
              <Image
                src="/chiessewby-logo.jpg"
                alt="chiessewby"
                fill
                sizes="36px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-[#F4C4A4]">
                chiessewby
              </p>
              <p className="truncate text-[9px] leading-tight text-white/45">
                Fashion &amp; aksesoris hand-made
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream/10 text-[10px] font-bold text-cream ring-1 ring-white/15">
                CM
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-white">
                  Cutie Manurung
                </p>
                <p className="truncate text-[9px] text-white/40">Owner</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar"
              aria-label="Keluar dari akun"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
            >
              <LogoutIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { orders } = useOrders();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  function handleLogout() {
    endSession();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col bg-forest text-white lg:flex">
        <SidebarContent
          pathname={pathname}
          ordersCount={orders.length}
          onNavigate={() => undefined}
          onLogout={handleLogout}
        />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-forest px-4 py-3 text-white lg:hidden">
          <Link href="/pesanan" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream">
              <Image
                src="/kriyatrack-k-logo.png"
                alt="KriyaTrack"
                width={22}
                height={22}
                className="h-5 w-5 object-contain"
              />
            </span>
            <span className="text-sm font-bold tracking-tight">KriyaTrack</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/70">
              {orders.length} PO
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={menuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/15"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi KriyaTrack"
            className="relative flex h-full w-[280px] max-w-[82vw] flex-col bg-forest text-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Tutup menu"
              className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
            <SidebarContent
              pathname={pathname}
              ordersCount={orders.length}
              onNavigate={() => setMenuOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}
    </div>
  );
}
