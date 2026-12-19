"use client";

import { useEffect } from "react";
import { CloseIcon, TrashIcon } from "@/shared/components/icons";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.5)] dark:border-zinc-800 dark:bg-[#18212b]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="text-terracotta">
            <TrashIcon className="h-5 w-5" />
          </span>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 dark:text-zinc-400 transition hover:bg-cream/60 hover:text-forest dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <h2 className="mt-3 text-sm font-bold tracking-tight text-forest dark:text-zinc-100">
          {title}
        </h2>
        <p className="mt-2 text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          {message}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center justify-center rounded-full border border-zinc-200 px-4 text-[11px] font-semibold text-zinc-600 transition hover:bg-cream/60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-[#243241]/60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex h-9 items-center justify-center rounded-full px-4 text-[11px] font-semibold text-white transition ${
              destructive ? "bg-red-600 hover:bg-red-700" : "bg-forest hover:bg-forest-700"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
