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

  useEffect(() => {
    let active = true;

    fetch("/api/batches", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json().catch(() => null)) as
          | BatchListResponse
          | null;

        if (!active || !data || !data.ok) return;
        setBatches(data.batches.filter((batch) => batch.status === "open"));
      })
      .catch(() => {
        // Daftar batch gagal dimuat: form katalog tetap bisa dipakai.
      });

    return () => {
      active = false;
    };
  }, []);

  const batch = batches.find((item) => item.slug === selectedSlug) ?? null;
  const activeSlug = batch ? batch.slug : null;

  return (
    <div>
      <div className="border-b border-zinc-200/80 bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6">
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
          {batches.map((item) => (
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
      </div>

      {batch ? <BatchOrderForm batch={batch} /> : <PublicOrderForm />}
    </div>
  );
}
