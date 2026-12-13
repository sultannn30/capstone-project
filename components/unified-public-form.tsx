"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PublicOrderForm } from "./public-order-form";
import { BatchOrderForm } from "./batch-order-form";
import type { OrderBatch } from "@/lib/types";

type BatchListResponse =
  | { ok: true; batches: OrderBatch[] }
  | { ok: false; message: string };

/**
 * Satu halaman publik untuk seluruh form: katalog umum maupun batch custom.
 * Pelanggan memilih salah satu form lewat tombol; tautan dengan ?batch=<slug>
 * juga diterima agar tautan batch tetap bisa dikirim.
 */
export function UnifiedPublicForm() {
  const searchParams = useSearchParams();
  const requestedSlug = searchParams.get("batch");
  const [batches, setBatches] = useState<OrderBatch[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    requestedSlug || null,
  );
  const [loadingBatches, setLoadingBatches] = useState(Boolean(requestedSlug));

  useEffect(() => {
    let active = true;

    fetch("/api/batches", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json().catch(() => null)) as
          | BatchListResponse
          | null;

        if (!active) return;
        if (data && data.ok) {
          setBatches(data.batches);
        }
      })
      .catch(() => {
        // Daftar batch gagal dimuat: form katalog tetap bisa dipakai.
      })
      .finally(() => {
        if (active) setLoadingBatches(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openBatches = batches.filter((item) => item.status === "open");
  const batch =
    batches.find(
      (item) => item.slug === selectedSlug && item.status !== "draft",
    ) ?? null;
  const activeSlug = batch ? batch.slug : null;

  if (loadingBatches && requestedSlug) {
    return (
      <div className="min-h-screen bg-[#F7F5EF]">
        <div className="h-16 bg-forest" />
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="h-8 w-64 animate-pulse rounded-full bg-zinc-200/70" />
          <div className="mt-6 h-72 animate-pulse rounded-2xl bg-white/80" />
        </div>
      </div>
    );
  }

  const switcher =
    openBatches.length > 0 ? (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
          Pilih form:
        </span>
        <button
          type="button"
          onClick={() => setSelectedSlug(null)}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition ${
            activeSlug === null
              ? "bg-forest text-white shadow-sm"
              : "border border-zinc-200 bg-white text-zinc-600 hover:border-forest/30 hover:text-forest"
          }`}
        >
          Form katalog (Umum)
        </button>
        {openBatches.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedSlug(item.slug)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition ${
              activeSlug === item.slug
                ? "bg-forest text-white shadow-sm"
                : "border border-zinc-200 bg-white text-zinc-600 hover:border-forest/30 hover:text-forest"
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>
    ) : undefined;

  return batch ? (
    <BatchOrderForm batch={batch} formSwitcher={switcher} />
  ) : (
    <PublicOrderForm formSwitcher={switcher} />
  );
}
