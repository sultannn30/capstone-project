"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { buildOrderAlerts } from "@/features/alerts/lib/alerts";
import { setLocale, tr, useLocale, type Locale } from "@/shared/lib/i18n";
import { isCompletedOrder } from "@/features/orders/lib/orders";
import { OWNER_PROFILE } from "@/features/auth/lib/owner";
import { endSession } from "@/features/auth/lib/session";
import {
  getSidebarServerSnapshot,
  getSidebarSnapshot,
  subscribeSidebar,
  toggleSidebar,
} from "@/shared/lib/sidebar-store";
import {
  AlertIcon,
  BellIcon,
  CheckIcon,
  ClipboardListIcon,
  CloseIcon,
  HomeIcon,
  LogoutIcon,
  MailIcon,
  MenuIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SettingsIcon,
  SparklesIcon,
} from "@/shared/components/icons";
import { useOrders } from "@/features/orders/components/orders-provider";

type NavBadge = "orders" | "alerts";

type NavItem = {
  href: string;
  label: string;
  labelEn: string;
  hint: string;
  hintEn: string;
  icon: (props: { className?: string }) => ReactNode;
  isActive: (pathname: string) => boolean;
  badge?: NavBadge;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    labelEn: "Dashboard",
    hint: "Ringkasan & proyeksi",
    hintEn: "Overview & forecast",
    icon: HomeIcon,
    isActive: (pathname) => pathname === "/dashboard",
  },
  {
    href: "/pesanan",
    label: "Pesanan PO",
    labelEn: "PO Orders",
    hint: "Input, progres & riwayat",
    hintEn: "Create, track & history",
    icon: ClipboardListIcon,
    isActive: (pathname) =>
      pathname.startsWith("/pesanan") ||
      pathname.startsWith("/pelacakan") ||
      pathname.startsWith("/riwayat"),
    badge: "orders",
  },
  {
    href: "/batch",
    label: "Form & Batch",
    labelEn: "Forms & Batches",
    hint: "Periode & form publik",
    hintEn: "Period & public forms",
    icon: SparklesIcon,
    isActive: (pathname) =>
      pathname.startsWith("/batch") || pathname === "/form",
  },
  {
    href: "/pengaturan",
    label: "Pengaturan",
    labelEn: "Settings",
    hint: "Profil & sistem",
    hintEn: "Profile & system",
    icon: SettingsIcon,
    isActive: (pathname) => pathname.startsWith("/pengaturan"),
  },
];

type SidebarContentProps = {
  pathname: string;
  locale: Locale;
  activeOrdersCount: number;
  alertsCount: number;
  collapsed: boolean;
  onNavigate: () => void;
  onLogout: () => void;
  onToggleCollapsed?: () => void;
};

function SidebarContent({
  pathname,
  locale,
  activeOrdersCount,
  alertsCount,
  collapsed,
  onNavigate,
  onLogout,
  onToggleCollapsed,
}: SidebarContentProps) {
  function badgeValue(kind?: NavBadge): number {
    if (kind === "orders") return activeOrdersCount;
    if (kind === "alerts") return alertsCount;
    return 0;
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      <div
        className={`flex items-center gap-2 pt-5 ${
          collapsed ? "px-3" : "px-4"
        }`}
      >
        <Link
          href="/dashboard"
          onClick={onNavigate}
          title={collapsed ? "KriyaTrack" : undefined}
          aria-label={collapsed ? "KriyaTrack — Dashboard" : undefined}
          className={`flex min-w-0 items-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 ${
            collapsed ? "justify-center gap-0" : "gap-3"
          }`}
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
          <span
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              collapsed
                ? "ml-0 max-w-0 opacity-0"
                : "max-w-[160px] opacity-100"
            }`}
          >
            <span className="block whitespace-nowrap text-base font-bold tracking-tight text-white">
              KriyaTrack
            </span>
            <span className="block whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.22em] text-white/45">
              Manajemen PO
            </span>
          </span>
        </Link>

        {!collapsed && onToggleCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label="Ciutkan sidebar"
            title="Ciutkan sidebar"
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
          >
            <PanelLeftCloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {collapsed && onToggleCollapsed && (
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label="Buka sidebar"
          title="Buka sidebar"
          className="mx-3 mt-3 flex h-8 items-center justify-center rounded-lg bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
        >
          <PanelLeftOpenIcon className="h-4 w-4" />
        </button>
      )}

      <nav
        aria-label="Menu utama"
        className={`mt-6 ${collapsed ? "px-2" : "px-3"}`}
      >
        {!collapsed && (
          <p className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/40">
            Menu utama
          </p>
        )}
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = item.isActive(pathname);
            const Icon = item.icon;
            const badge = badgeValue(item.badge);
            const label = locale === "en" ? item.labelEn : item.label;
            const hint = locale === "en" ? item.hintEn : item.hint;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? label : undefined}
                  title={collapsed ? label : undefined}
                  className={`group relative flex items-center rounded-xl text-sm transition ${
                    collapsed ? "justify-center px-2 py-3" : "gap-3 px-3 py-2.5"
                  } ${
                    active
                      ? "bg-white/10 font-semibold text-white ring-1 ring-white/10"
                      : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-terracotta" />
                  )}

                  <span className="relative shrink-0">
                    <Icon
                      className={`h-[18px] w-[18px] ${
                        active ? "text-cream" : "text-white/50"
                      }`}
                    />
                    {collapsed && badge > 0 && (
                      <span
                        className={`absolute -right-1.5 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-0.5 text-[8px] font-bold text-white ${
                          item.badge === "alerts" ? "bg-red-500" : "bg-terracotta"
                        }`}
                      >
                        {badge > 9 ? "9+" : badge}
                      </span>
                    )}
                  </span>

                  <span
                    className={`min-w-0 overflow-hidden transition-all duration-300 ease-in-out ${
                      collapsed
                        ? "ml-0 max-w-0 opacity-0"
                        : "ml-3 max-w-[180px] opacity-100"
                    }`}
                  >
                    <span className="block whitespace-nowrap leading-tight">
                      {label}
                    </span>
                    <span
                      className={`block whitespace-nowrap text-[10px] leading-tight ${
                        active ? "text-white/55" : "text-white/35"
                      }`}
                    >
                      {hint}
                    </span>
                  </span>

                  {!collapsed && badge > 0 && (
                    <span
                      className={`ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        item.badge === "alerts"
                          ? "bg-red-500/20 text-red-200"
                          : "bg-cream/15 text-cream"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto">
        <div
          className={`border-t border-white/10 py-3.5 ${
            collapsed ? "px-2" : "px-4"
          }`}
        >
          <div
            className={`flex items-center ${
              collapsed ? "flex-col gap-2" : "gap-2.5"
            }`}
          >
            <span
              title={`${OWNER_PROFILE.name} — ${OWNER_PROFILE.email}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-forest shadow-sm"
            >
              <MailIcon className="h-4 w-4" />
            </span>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/40">
                  {tr(locale, "Akun Pemilik (Gmail)", "Owner Account (Gmail)")}
                </p>
                <p className="truncate text-[11px] font-semibold text-white">
                  {OWNER_PROFILE.name}
                </p>
                <p className="truncate text-[9px] text-white/45">
                  {OWNER_PROFILE.email}
                </p>
              </div>
            )}

            <div className={`flex items-center gap-1 ${collapsed ? "flex-col" : "ml-auto"}`}>
              <button
                type="button"
                onClick={() => setLocale(locale === "id" ? "en" : "id")}
                title={tr(locale, "Ganti ke English", "Switch to Indonesian")}
                aria-label={tr(locale, "Ganti bahasa", "Switch language")}
                className="flex h-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 px-2 text-[10px] font-bold text-cream transition hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
              >
                {locale.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={onLogout}
                title={tr(locale, "Keluar", "Sign out")}
                aria-label={tr(locale, "Keluar dari akun", "Sign out")}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
              >
                <LogoutIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const {
    orders,
    importNotice,
    dismissImportNotice,
    storageWarning,
    dismissStorageWarning,
  } = useOrders();
  const [menuOpen, setMenuOpen] = useState(false);
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot,
  );

  const activeOrdersCount = useMemo(
    () => orders.filter((order) => !isCompletedOrder(order)).length,
    [orders],
  );

  const alertsCount = useMemo(() => buildOrderAlerts(orders).length, [orders]);

  const activeNav = NAV_ITEMS.find((item) => item.isActive(pathname));
  const headerTitle = activeNav
    ? locale === "en"
      ? activeNav.labelEn
      : activeNav.label
    : "Dashboard";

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
    <div className="min-h-screen bg-[#F4F0E8] lg:flex">
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden bg-forest text-white transition-[width] duration-300 ease-in-out print:hidden lg:flex ${
          collapsed ? "w-[76px]" : "w-[264px]"
        }`}
      >
        <SidebarContent
          pathname={pathname}
          locale={locale}
          activeOrdersCount={activeOrdersCount}
          alertsCount={alertsCount}
          collapsed={collapsed}
          onNavigate={() => undefined}
          onLogout={handleLogout}
          onToggleCollapsed={toggleSidebar}
        />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 hidden h-12 items-center justify-between gap-3 border-b border-zinc-200/80 bg-white/95 px-6 backdrop-blur print:hidden lg:flex xl:px-8">
          <div className="flex min-w-0 items-center gap-2 text-[11px]">
            <span className="font-semibold text-forest">chiessewby</span>
            <span className="text-zinc-300">/</span>
            <span className="truncate text-zinc-500">{headerTitle}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <span className="rounded-full bg-cream px-2.5 py-1 text-[10px] font-medium text-forest/70">
              {activeOrdersCount} PO aktif
            </span>
            <Link
              href="/alert"
              aria-label={`Buka Notifikasi${alertsCount > 0 ? ` (${alertsCount})` : ""}`}
              title={tr(locale, "Notifikasi", "Notifications")}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-forest transition hover:border-forest/30 hover:bg-cream/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/20"
            >
              <BellIcon className="h-4 w-4" />
              {alertsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {alertsCount > 9 ? "9+" : alertsCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-forest px-4 py-3 text-white print:hidden lg:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5">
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
            <button
              type="button"
              onClick={() => setLocale(locale === "id" ? "en" : "id")}
              aria-label={tr(locale, "Ganti bahasa", "Switch language")}
              className="flex h-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 px-2 text-[10px] font-bold text-cream transition hover:bg-white/20"
            >
              {locale.toUpperCase()}
            </button>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/70">
              {activeOrdersCount} PO aktif
            </span>
            <Link
              href="/alert"
              aria-label={`Buka Notifikasi${alertsCount > 0 ? ` (${alertsCount})` : ""}`}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/15"
            >
              <BellIcon className="h-5 w-5" />
              {alertsCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-bold text-white ring-2 ring-forest">
                  {alertsCount > 9 ? "9+" : alertsCount}
                </span>
              )}
            </Link>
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

        <main className="min-w-0 flex-1">
          <div className="w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {importNotice ? (
              <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[11px] text-emerald-900">
                <CheckIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                <p className="flex-1">
                  <strong className="font-semibold">
                    {importNotice} pesanan baru
                  </strong>{" "}
                  dari form publik sudah ditambahkan ke tabel.
                </p>
                <Link
                  href="/pesanan"
                  onClick={dismissImportNotice}
                  className="font-semibold text-emerald-800 underline-offset-2 hover:underline"
                >
                  Lihat tabel
                </Link>
                <button
                  type="button"
                  onClick={dismissImportNotice}
                  aria-label="Tutup notifikasi pesanan baru"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-emerald-700 transition hover:bg-emerald-100"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}
            {storageWarning ? (
              <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] text-amber-900">
                <AlertIcon className="h-4 w-4 shrink-0 text-amber-600" />
                <p className="flex-1">
                  <strong className="font-semibold">
                    Penyimpanan browser hampir penuh.
                  </strong>{" "}
                  Pesanan terbaru tetap tampil, tetapi perubahan bisa hilang
                  setelah halaman dimuat ulang. Hapus pesanan lama atau bukti
                  pembayaran yang sudah diverifikasi.
                </p>
                <button
                  type="button"
                  onClick={dismissStorageWarning}
                  aria-label="Tutup peringatan penyimpanan"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-amber-700 transition hover:bg-amber-100"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}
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
              locale={locale}
              activeOrdersCount={activeOrdersCount}
              alertsCount={alertsCount}
              collapsed={false}
              onNavigate={() => setMenuOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}
    </div>
  );
}
