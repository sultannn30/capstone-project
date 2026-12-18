"use client";

import type { ReactNode } from "react";
import {
  itemFieldId,
  MAX_ITEM_QUANTITY,
  type OrderItemField,
  type ProductOption,
} from "@/features/orders/lib/order-items";
import type { OrderItemValue } from "@/shared/types";
import { PlusIcon, TrashIcon } from "@/shared/components/icons";

const STANDARD_SIZES = ["All Size", "XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;

export function Label({
  htmlFor,
  children,
  optional,
}: {
  htmlFor: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-zinc-700"
    >
      {children}
      {optional ? (
        <span className="font-normal text-zinc-400">(opsional)</span>
      ) : (
        <span className="text-terracotta">*</span>
      )}
    </label>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-[11px] font-medium text-red-600">
      {message}
    </p>
  );
}

export function inputClass(error?: string): string {
  return `h-10 w-full rounded-xl border bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:outline-none focus:ring-2 ${
    error
      ? "border-red-300 focus:border-red-400 focus:ring-red-100"
      : "border-zinc-200 focus:border-forest/40 focus:ring-forest/10"
  } disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-400`;
}

/** Memetakan kunci error `items.<index>.<field>` ke ID input kartu item. */
export function itemErrorFieldId(prefix: string, key: string): string | undefined {
  if (!key.startsWith("items.")) return undefined;
  const [, index, field] = key.split(".");
  return itemFieldId(prefix, Number(index), field as OrderItemField);
}

export function focusField(id?: string): void {
  if (id) document.getElementById(id)?.focus();
}

export function SectionTitle({ step, title }: { step: string; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cream font-mono text-[10px] font-bold text-forest">
        {step}
      </span>
      <h2 className="text-sm font-semibold text-forest">{title}</h2>
    </div>
  );
}

/**
 * Kartu item standar: 4 field.
 * - Nama Produk: input teks bebas.
 * - Size: satu-satunya dropdown (ukuran standar / dari batch).
 * - Varian Warna: input teks bebas.
 * - Jumlah: input angka.
 */
export function OrderItemCard({
  prefix,
  index,
  item,
  options,
  errors,
  onChange,
  onRemove,
  canRemove,
  showHeader = true,
}: {
  prefix: string;
  index: number;
  item: OrderItemValue;
  options: ProductOption[];
  errors: Record<string, string>;
  onChange: (field: OrderItemField, value: string) => void;
  onRemove?: () => void;
  canRemove?: boolean;
  showHeader?: boolean;
}) {
  const id = (field: OrderItemField) => itemFieldId(prefix, index, field);
  const error = (field: OrderItemField) => errors[`items.${index}.${field}`];

  const batchSizes = Array.from(new Set(options.flatMap((option) => option.sizes)));
  const sizes = batchSizes.length > 0 ? batchSizes : [...STANDARD_SIZES];

  return (
    <fieldset className="m-0 min-w-0 rounded-xl border border-zinc-200 bg-white p-3.5 sm:p-4">
      <legend className="sr-only">Item pesanan {index + 1}</legend>
      {showHeader && (
        <div className="flex items-center justify-between gap-2" aria-hidden="true">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-forest">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cream font-mono text-[9px]">
              {index + 1}
            </span>
            Item {String(index + 1).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-2">
            {canRemove && onRemove && (
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Hapus item ${index + 1}`}
                title="Hapus item"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className={showHeader ? "mt-3 grid gap-3 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-2"}>
        <div className="sm:col-span-2">
          <Label htmlFor={id("product")}>Nama Produk</Label>
          <input
            id={id("product")}
            type="text"
            value={item.product}
            onChange={(event) => onChange("product", event.target.value)}
            placeholder="Contoh: Blouse Linen"
            autoComplete="off"
            aria-invalid={Boolean(error("product"))}
            aria-describedby={error("product") ? `${id("product")}-error` : undefined}
            className={inputClass(error("product"))}
          />
          <FieldError id={`${id("product")}-error`} message={error("product")} />
        </div>

        <div>
          <Label htmlFor={id("size")}>Size</Label>
          <select
            id={id("size")}
            value={item.size}
            onChange={(event) => onChange("size", event.target.value)}
            aria-invalid={Boolean(error("size"))}
            aria-describedby={error("size") ? `${id("size")}-error` : undefined}
            className={inputClass(error("size"))}
          >
            <option value="">Pilih size…</option>
            {sizes.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
          <FieldError id={`${id("size")}-error`} message={error("size")} />
        </div>

        <div>
          <Label htmlFor={id("color")}>Varian Warna</Label>
          <input
            id={id("color")}
            type="text"
            value={item.color}
            onChange={(event) => onChange("color", event.target.value)}
            placeholder="Contoh: Sage, Butter, Hitam"
            aria-invalid={Boolean(error("color"))}
            aria-describedby={error("color") ? `${id("color")}-error` : undefined}
            className={inputClass(error("color"))}
          />
          <FieldError id={`${id("color")}-error`} message={error("color")} />
        </div>

        <div>
          <Label htmlFor={id("quantity")}>Jumlah</Label>
          <input
            id={id("quantity")}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_ITEM_QUANTITY}
            step={1}
            value={item.quantity}
            onChange={(event) => onChange("quantity", event.target.value)}
            aria-invalid={Boolean(error("quantity"))}
            aria-describedby={error("quantity") ? `${id("quantity")}-error` : undefined}
            className={inputClass(error("quantity"))}
          />
          <FieldError id={`${id("quantity")}-error`} message={error("quantity")} />
        </div>
      </div>
    </fieldset>
  );
}

export function AddItemButton({
  onClick,
  disabled,
  label = "Tambah Item",
}: {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-forest/30 bg-white text-xs font-semibold text-forest transition hover:border-forest/60 hover:bg-cream/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/20 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <PlusIcon className="h-4 w-4" />
      {label}
    </button>
  );
}
