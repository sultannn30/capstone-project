"use client";

import { statusLabel, useLocale } from "@/shared/lib/i18n";
import { statusIndex } from "@/features/orders/lib/orders";
import { ORDER_STATUSES, type OrderStatus } from "@/shared/types";
import { CheckIcon } from "@/shared/components/icons";

export function StatusStepper({ status }: { status: OrderStatus }) {
  const locale = useLocale();
  const current = statusIndex(status);

  return (
    <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
      {ORDER_STATUSES.map((step, index) => {
        const isDone = index < current;
        const isCurrent = index === current;

        return (
          <li key={step} className="relative flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ring-1 ${
                  isDone
                    ? "bg-forest text-white ring-forest"
                    : isCurrent
                      ? "bg-cream text-forest ring-forest"
                      : "bg-white text-zinc-400 ring-zinc-200"
                }`}
              >
                {isDone ? <CheckIcon className="h-3.5 w-3.5" /> : index + 1}
              </span>
              {index < ORDER_STATUSES.length - 1 && (
                <span
                  className={`hidden h-px flex-1 sm:block ${
                    index < current ? "bg-forest/40" : "bg-zinc-200"
                  }`}
                />
              )}
            </div>
            <span
              className={`text-[10px] font-medium leading-tight sm:text-[11px] ${
                isCurrent
                  ? "text-forest"
                  : isDone
                    ? "text-zinc-600"
                    : "text-zinc-400"
              }`}
            >
              {statusLabel(step, locale)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
