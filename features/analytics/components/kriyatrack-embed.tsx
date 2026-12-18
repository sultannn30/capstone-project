"use client";

import { useEffect, useMemo, useState } from "react";
import { useTheme } from "@/shared/lib/theme";
import { ExternalLinkIcon, RefreshIcon } from "@/shared/components/icons";

const DEFAULT_URL =
  "https://dashboard-capstone-project-y2dumclbvlzshjhnrrq5us.streamlit.app";

function buildEmbedSrc(
  baseUrl: string,
  theme: "light" | "dark",
  labelMode: "name" | "sku",
  cacheBuster: number,
): string {
  const trimmed = baseUrl.replace(/\/+$/, "");
  const params = new URLSearchParams({
    embed: "true",
    theme,
    embed_options: theme === "dark" ? "dark_theme" : "light_theme",
    label: labelMode,
  });
  if (cacheBuster > 0) params.set("_r", String(cacheBuster));
  return `${trimmed}/?${params.toString()}`;
}

export function KriyaTrackEmbed({
  streamlitUrl = DEFAULT_URL,
  labelMode = "name",
}: {
  streamlitUrl?: string;
  labelMode?: "name" | "sku";
}) {
  const theme = useTheme();
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [slowSrc, setSlowSrc] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const src = useMemo(
    () => buildEmbedSrc(streamlitUrl, theme, labelMode, reloadKey),
    [streamlitUrl, theme, labelMode, reloadKey],
  );
  const isLoading = loadedSrc !== src;
  const showFallbackHint = slowSrc === src;

  useEffect(() => {
    const timer = window.setTimeout(() => setSlowSrc(src), 12_000);
    return () => window.clearTimeout(timer);
  }, [src]);

  function reload() {
    setReloadKey((value) => value + 1);
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,20,0.04)] dark:border-zinc-800 dark:bg-[#18212b]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 px-4 py-3 dark:border-zinc-800">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-terracotta/15 text-terracotta dark:bg-terracotta/20 dark:text-[#e6cf9a]">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 19V5m0 14h16M8 15l3-4 3 2 4-6"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-forest dark:text-zinc-100">
              Dashboard Analitik Streamlit
            </p>
            <p className="truncate text-[10px] text-zinc-500 dark:text-zinc-400">
              Terhubung ke data KriyaTrack • tema mengikuti mode{" "}
              {theme === "dark" ? "gelap" : "terang"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={reload}
            aria-label="Muat ulang dashboard analitik"
            title="Muat ulang"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-[10px] font-semibold text-zinc-600 transition hover:border-forest/30 hover:text-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/30 dark:border-zinc-700 dark:bg-[#141c24] dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Muat ulang
          </button>
          <a
            href={streamlitUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Buka dashboard analitik di tab baru"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-forest px-2.5 text-[10px] font-semibold text-white transition hover:bg-forest-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 dark:bg-[#263a50] dark:hover:bg-[#2f4a66]"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
            Tab baru
          </a>
        </div>
      </div>

      <div className="relative bg-[#F4F0E8]/60 dark:bg-[#111922]">
        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#F4F0E8]/85 px-4 text-center dark:bg-[#111922]/90"
          >
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-forest/20 border-t-forest dark:border-zinc-700 dark:border-t-zinc-200" />
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Memuat dashboard analitik KriyaTrack…
            </p>
            {showFallbackHint && (
              <p className="max-w-xs text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                Masih memuat? Kalau embed diblokir browser, buka lewat tombol{" "}
                <span className="font-semibold">Tab baru</span>.
              </p>
            )}
          </div>
        )}

        <iframe
          key={src}
          src={src}
          title="KriyaTrack — Dashboard Analitik UMKM Chiessewby"
          className="block h-[calc(100dvh-240px)] min-h-[560px] w-full border-0 sm:min-h-[640px]"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setLoadedSrc(src)}
          allow="clipboard-write; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-downloads allow-forms allow-popups"
        />
      </div>
    </section>
  );
}
