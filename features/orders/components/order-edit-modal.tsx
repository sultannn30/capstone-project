"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AlertIcon, CloseIcon } from "@/shared/components/icons";
import { formatCurrency } from "@/shared/lib/format";
import type { Order } from "@/shared/types";
import { useOrders } from "@/features/orders/components/orders-provider";

const INPUT_CLASS =
  "h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10 disabled:cursor-wait disabled:opacity-60 dark:border-zinc-700 dark:bg-[#141c24] dark:text-zinc-100 dark:placeholder:text-zinc-500";

const LABEL_CLASS =
  "mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-500 dark:text-zinc-400";

function Field({
  id,
  label,
  children,
  hint,
}: {
  id: string;
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1 text-[10px] text-zinc-400 dark:text-zinc-500">{hint}</p>
      )}
    </div>
  );
}

export function OrderEditModal({
  order,
  onClose,
  onSaved,
}: {
  order: Order;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { updateOrder } = useOrders();
  const [customerName, setCustomerName] = useState(order.customerName);
  const [contact, setContact] = useState(order.contact);
  const [product, setProduct] = useState(order.product);
  const [size, setSize] = useState(order.size ?? "");
  const [color, setColor] = useState(order.color ?? "");
  const [quantity, setQuantity] = useState(String(order.quantity));
  const [unitPrice, setUnitPrice] = useState(String(order.unitPrice));
  const [shippingAddress, setShippingAddress] = useState(order.shippingAddress);
  const [notes, setNotes] = useState(order.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose, saving]);

  const qtyNumber = Number(quantity);
  const priceNumber = Number(unitPrice);
  const totalPreview =
    Number.isInteger(qtyNumber) && qtyNumber > 0 && Number.isFinite(priceNumber) && priceNumber > 0
      ? qtyNumber * priceNumber
      : null;

  function validate(): string | null {
    if (customerName.trim().length < 2) {
      return "Nama pelanggan minimal 2 karakter.";
    }
    if (contact.trim().length < 5) {
      return "Kontak minimal 5 karakter.";
    }
    if (product.trim().length < 2) {
      return "Nama produk minimal 2 karakter.";
    }
    if (size.trim().length > 50) return "Ukuran maksimal 50 karakter.";
    if (color.trim().length > 50) return "Warna maksimal 50 karakter.";
    if (!Number.isInteger(qtyNumber) || qtyNumber < 1) {
      return "Jumlah harus bilangan bulat minimal 1.";
    }
    if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      return "Harga satuan harus lebih dari 0.";
    }
    if (shippingAddress.trim().length > 500) {
      return "Alamat pengiriman maksimal 500 karakter.";
    }
    if (notes.trim().length > 500) {
      return "Catatan maksimal 500 karakter.";
    }
    const newTotal = qtyNumber * priceNumber;
    if (newTotal < order.dp) {
      return `Total baru (${formatCurrency(newTotal)}) lebih kecil dari yang sudah dibayar (${formatCurrency(order.dp)}).`;
    }
    if (order.status === "Siap Kirim" && newTotal - order.dp > 0) {
      return "Pesanan Siap Kirim harus tetap lunas (sisa pembayaran Rp 0).";
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);
    const result = await updateOrder(order.id, {
      customerName: customerName.trim(),
      contact: contact.trim(),
      product: product.trim(),
      size: size.trim(),
      color: color.trim(),
      quantity: qtyNumber,
      unitPrice: priceNumber,
      shippingAddress: shippingAddress.trim(),
      notes: notes.trim(),
    });

    if (!result.ok) {
      setSaving(false);
      setError(result.message ?? "Perubahan gagal disimpan.");
      return;
    }
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8 sm:items-center print:hidden">
      <button
        type="button"
        aria-label="Tutup editor pesanan"
        onClick={() => {
          if (!saving) onClose();
        }}
        className="fixed inset-0 cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-edit-title"
        className="relative z-10 w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#18212b]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800 sm:px-5">
          <div>
            <h2
              id="order-edit-title"
              className="text-sm font-bold tracking-tight text-forest dark:text-zinc-100"
            >
              Edit detail pesanan
            </h2>
            <p className="mt-0.5 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
              {order.code} • {order.customerName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-4 py-4 sm:px-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="edit-order-name" label="Nama pelanggan">
              <input
                id="edit-order-name"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                disabled={saving}
                maxLength={120}
                className={INPUT_CLASS}
                autoComplete="off"
              />
            </Field>
            <Field id="edit-order-contact" label="Kontak (WA/HP)">
              <input
                id="edit-order-contact"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                disabled={saving}
                maxLength={60}
                className={INPUT_CLASS}
                autoComplete="off"
              />
            </Field>
            <Field id="edit-order-product" label="Produk">
              <input
                id="edit-order-product"
                value={product}
                onChange={(event) => setProduct(event.target.value)}
                disabled={saving}
                maxLength={120}
                className={INPUT_CLASS}
                autoComplete="off"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="edit-order-size" label="Ukuran">
                <input
                  id="edit-order-size"
                  value={size}
                  onChange={(event) => setSize(event.target.value)}
                  disabled={saving}
                  maxLength={50}
                  className={INPUT_CLASS}
                  autoComplete="off"
                />
              </Field>
              <Field id="edit-order-color" label="Warna">
                <input
                  id="edit-order-color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  disabled={saving}
                  maxLength={50}
                  className={INPUT_CLASS}
                  autoComplete="off"
                />
              </Field>
            </div>
            <Field id="edit-order-qty" label="Jumlah (pcs)">
              <input
                id="edit-order-qty"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                disabled={saving}
                className={INPUT_CLASS}
              />
            </Field>
            <Field id="edit-order-price" label="Harga satuan (Rp)">
              <input
                id="edit-order-price"
                type="number"
                min={1}
                step={500}
                inputMode="numeric"
                value={unitPrice}
                onChange={(event) => setUnitPrice(event.target.value)}
                disabled={saving}
                className={INPUT_CLASS}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field id="edit-order-address" label="Alamat pengiriman">
                <textarea
                  id="edit-order-address"
                  value={shippingAddress}
                  onChange={(event) => setShippingAddress(event.target.value)}
                  disabled={saving}
                  rows={2}
                  maxLength={500}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10 disabled:cursor-wait disabled:opacity-60 dark:border-zinc-700 dark:bg-[#141c24] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id="edit-order-notes" label="Catatan" hint="Maksimal 500 karakter.">
                <textarea
                  id="edit-order-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  disabled={saving}
                  rows={2}
                  maxLength={500}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10 disabled:cursor-wait disabled:opacity-60 dark:border-zinc-700 dark:bg-[#141c24] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </Field>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-[#F4F0E8]/70 px-3 py-2.5 text-[11px] dark:border-zinc-800 dark:bg-[#141c24]">
            <div>
              <p className="text-zinc-500 dark:text-zinc-400">Total baru</p>
              <p className="text-sm font-bold text-forest dark:text-zinc-100">
                {totalPreview !== null ? formatCurrency(totalPreview) : "—"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-zinc-500 dark:text-zinc-400">Sudah dibayar</p>
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                {formatCurrency(order.dp)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-zinc-500 dark:text-zinc-400">Sisa pelunasan</p>
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                {totalPreview !== null
                  ? formatCurrency(Math.max(0, totalPreview - order.dp))
                  : "—"}
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
            >
              <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 px-3.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-forest px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-forest-700 disabled:cursor-wait disabled:opacity-60 dark:bg-[#3d566b] dark:hover:bg-[#4a6580]"
            >
              {saving && (
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"
                />
              )}
              {saving ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
