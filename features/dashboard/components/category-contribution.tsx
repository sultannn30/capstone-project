"use client";

import {
  computeCategoryShares,
  computeOrderTypeBreakdown,
  type CategoryShare,
} from "@/features/ai/lib/ai";
import type { Order } from "@/shared/types";

type CategoryContributionProps = {
  orders: Order[];
  mode: "share" | "type";
};

function ShareRow({ name, share }: { name: string; share: number }) {
  const percent = Math.round(share * 100);
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[11px] font-medium text-zinc-700 dark:text-zinc-200">
          {name}
        </p>
        <p className="shrink-0 font-mono text-[10px] tabular-nums text-zinc-500 dark:text-zinc-400">
          {percent}%
        </p>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white dark:bg-zinc-800">
        <div
          className="h-full rounded-full bg-forest transition-[width] duration-300 dark:bg-[#8aa9c4]"
          style={{ width: `${Math.max(0, Math.min(100, share * 100))}%` }}
        />
      </div>
    </div>
  );
}

export function CategoryContribution({ orders, mode }: CategoryContributionProps) {
  if (mode === "share") {
    const { items } = computeCategoryShares(orders, "revenue");
    return (
      <div className="space-y-2.5">
        {items.map((item: CategoryShare) => (
          <ShareRow key={item.name} name={item.name} share={item.share} />
        ))}
        {items.length === 0 ? (
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Belum ada data kategori.</p>
        ) : null}
      </div>
    );
  }

  const breakdown = computeOrderTypeBreakdown(orders);
  const total = breakdown.total;
  return (
    <div className="space-y-2.5">
      <ShareRow
        name="Pesanan reguler"
        share={total > 0 ? breakdown.regular / total : 0}
      />
      <ShareRow
        name="Pesanan custom"
        share={total > 0 ? breakdown.custom / total : 0}
      />
      <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
        {total > 0
          ? `Total ${total.toLocaleString("id-ID")} per sesi.`
          : "Belum ada data."}
      </p>
    </div>
  );
}
