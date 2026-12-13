"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { CATALOG_PRODUCTS, findCatalogProduct } from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
import type {
  CreateOrderInput,
  OrderFormErrors,
  OrderFormField,
  OrderFormValues,
} from "@/lib/types";
import { ArrowLeftIcon, CheckIcon, ExternalLinkIcon, WalletIcon } from "./icons";
import { useOrders } from "./orders-provider";

const INITIAL_FORM: OrderFormValues = {
  customerName: "",
  contact: "",
  product: "",
  variant: "",
  quantity: "1",
  unitPrice: "",
  dp: "",
  shippingAddress: "",
  notes: "",
};

const PRODUCT_OPTIONS = CATALOG_PRODUCTS.map((product) => product.name);

const FIELD_IDS: Record<OrderFormField, string> = {
  customerName: "customer-name",
  contact: "contact",
  product: "product",
  variant: "variant",
  quantity: "quantity",
  unitPrice: "unit-price",
  dp: "dp",
  shippingAddress: "shipping-address",
  notes: "notes",
};

function validate(values: OrderFormValues): OrderFormErrors {
  const errors: OrderFormErrors = {};

  if (!values.customerName.trim()) {
    errors.customerName = "Nama pelanggan wajib diisi.";
  }
  if (!values.contact.trim()) {
    errors.contact = "Kontak pelanggan wajib diisi.";
  }
  if (!values.product.trim()) {
    errors.product = "Nama produk wajib diisi.";
  }
  if (!values.shippingAddress.trim()) {
    errors.shippingAddress = "Alamat pengiriman wajib diisi.";
  }

  const quantity = Number(values.quantity);
  if (
    !values.quantity.trim() ||
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    errors.quantity = "Kuantitas harus lebih dari 0.";
  } else if (!Number.isInteger(quantity)) {
    errors.quantity = "Kuantitas harus berupa bilangan bulat.";
  }

  const unitPrice = Number(values.unitPrice);
  if (!values.unitPrice.trim() || !Number.isFinite(unitPrice) || unitPrice <= 0) {
    errors.unitPrice = "Harga satuan harus lebih dari 0.";
  }

  const dp = Number(values.dp);
  const total = quantity * unitPrice;

  if (!values.dp.trim() || !Number.isFinite(dp) || dp < 0) {
    errors.dp = "Nominal DP wajib diisi dan tidak boleh negatif.";
  } else if (quantity > 0 && unitPrice > 0 && dp > total) {
    errors.dp = `DP tidak boleh melebihi total harga ${formatCurrency(total)}.`;
  }

  return errors;
}

function Label({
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

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-[11px] font-medium text-red-600">
      {message}
    </p>
  );
}

function inputClass(error?: string) {
  return `h-10 w-full rounded-xl border bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:outline-none focus:ring-2 ${
    error
      ? "border-red-300 focus:border-red-400 focus:ring-red-100"
      : "border-zinc-200 focus:border-forest/40 focus:ring-forest/10"
  }`;
}

function SectionTitle({ step, title }: { step: string; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cream font-mono text-[10px] font-bold text-forest">
        {step}
      </span>
      <h2 className="text-sm font-semibold text-forest">{title}</h2>
    </div>
  );
}

export function CreateOrderForm() {
  const { addOrder } = useOrders();
  const router = useRouter();
  const [form, setForm] = useState<OrderFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<OrderFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const quantity = Number(form.quantity) || 0;
  const unitPrice = Number(form.unitPrice) || 0;
  const dp = Number(form.dp) || 0;
  const total = quantity * unitPrice;
  const remaining = Math.max(total - dp, 0);
  const paidPct = total > 0 ? Math.min(Math.round((dp / total) * 100), 100) : 0;
  const catalogMatch = findCatalogProduct(form.product.trim());

  function update(field: OrderFormField, value: string): void {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  /** Memilih produk katalog sekaligus mengisi harga satuannya. */
  function updateProduct(value: string): void {
    const match = findCatalogProduct(value.trim());
    setForm((previous) => ({
      ...previous,
      product: value,
      unitPrice: match ? String(match.price) : previous.unitPrice,
    }));
    setErrors((previous) => {
      if (!previous.product && !previous.unitPrice) return previous;
      const next = { ...previous };
      delete next.product;
      if (match) delete next.unitPrice;
      return next;
    });
  }

  async function copyPublicLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/form`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);

    const firstInvalid = Object.keys(nextErrors)[0] as
      | OrderFormField
      | undefined;
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    const payload: CreateOrderInput = {
      customerName: form.customerName,
      contact: form.contact,
      product: form.product,
      variant: form.variant,
      quantity,
      unitPrice,
      dp,
      shippingAddress: form.shippingAddress,
      notes: form.notes,
    };

    setSubmitting(true);
    addOrder(payload);
    router.push("/pesanan");
  }

  return (
    <div>
      <Link
        href="/pesanan"
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 transition hover:text-forest"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        Kembali ke Pesanan PO
      </Link>

      <div className="mt-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta">
          Menu Input Pesanan
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-forest sm:text-[28px]">
          Tambah Pesanan PO
        </h1>
        <p className="mt-1 max-w-xl text-sm text-zinc-500">
          Catat pesanan custom secara terstruktur. Kolom bertanda{" "}
          <span className="font-semibold text-terracotta">*</span> wajib diisi
          sebelum pesanan disimpan.
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-dashed border-forest/25 bg-white/70 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-forest">
            <ExternalLinkIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-forest">
              Form publik untuk pelanggan
            </p>
            <p className="mt-0.5 max-w-lg text-[11px] leading-relaxed text-zinc-500">
              Bagikan link{" "}
              <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[10px] text-forest">
                /form
              </code>
              . Pelanggan mengisi sendiri, lalu pesanannya otomatis masuk ke
              tabel Pesanan PO.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={copyPublicLink}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-forest px-3 text-[11px] font-semibold text-white transition hover:bg-forest-700"
          >
            {copied ? "Tersalin" : "Salin link"}
          </button>
          <Link
            href="/form"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-[11px] font-semibold text-zinc-600 transition hover:border-forest/30 hover:text-forest"
          >
            Buka form
            <ExternalLinkIcon className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
      >
        <div className="space-y-4">
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <SectionTitle step="01" title="Data pelanggan" />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="customer-name">Nama pelanggan</Label>
                <input
                  id="customer-name"
                  type="text"
                  value={form.customerName}
                  onChange={(event) => update("customerName", event.target.value)}
                  placeholder="Contoh: Sinta Maharani"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.customerName)}
                  aria-describedby={
                    errors.customerName ? "customer-name-error" : undefined
                  }
                  className={inputClass(errors.customerName)}
                />
                <FieldError
                  id="customer-name-error"
                  message={errors.customerName}
                />
              </div>

              <div>
                <Label htmlFor="contact">Kontak (WhatsApp/Instagram)</Label>
                <input
                  id="contact"
                  type="text"
                  value={form.contact}
                  onChange={(event) => update("contact", event.target.value)}
                  placeholder="0812-3456-7890 atau @username"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.contact)}
                  aria-describedby={errors.contact ? "contact-error" : undefined}
                  className={inputClass(errors.contact)}
                />
                <FieldError id="contact-error" message={errors.contact} />
              </div>

              <div>
                <Label htmlFor="shipping-address">Alamat pengiriman</Label>
                <input
                  id="shipping-address"
                  type="text"
                  value={form.shippingAddress}
                  onChange={(event) =>
                    update("shippingAddress", event.target.value)
                  }
                  placeholder="Jalan, nomor, kota"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.shippingAddress)}
                  aria-describedby={
                    errors.shippingAddress ? "shipping-address-error" : undefined
                  }
                  className={inputClass(errors.shippingAddress)}
                />
                <FieldError
                  id="shipping-address-error"
                  message={errors.shippingAddress}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <SectionTitle step="02" title="Detail produk custom" />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <Label htmlFor="product">Produk</Label>
                <input
                  id="product"
                  type="text"
                  list="product-options"
                  value={form.product}
                  onChange={(event) => updateProduct(event.target.value)}
                  placeholder="Pilih atau tulis produk"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.product)}
                  aria-describedby={errors.product ? "product-error" : undefined}
                  className={inputClass(errors.product)}
                />
                <datalist id="product-options">
                  {PRODUCT_OPTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                <FieldError id="product-error" message={errors.product} />
              </div>

              <div>
                <Label htmlFor="variant" optional>
                  Spesifikasi custom
                </Label>
                <input
                  id="variant"
                  type="text"
                  value={form.variant}
                  onChange={(event) => update("variant", event.target.value)}
                  placeholder="Ukuran, warna, bordir, dll."
                  autoComplete="off"
                  className={inputClass()}
                />
              </div>

              <div>
                <Label htmlFor="quantity">Kuantitas</Label>
                <input
                  id="quantity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  value={form.quantity}
                  onChange={(event) => update("quantity", event.target.value)}
                  aria-invalid={Boolean(errors.quantity)}
                  aria-describedby={
                    errors.quantity ? "quantity-error" : undefined
                  }
                  className={inputClass(errors.quantity)}
                />
                <FieldError id="quantity-error" message={errors.quantity} />
              </div>

              <div>
                <Label htmlFor="unit-price">Harga satuan (Rp)</Label>
                <input
                  id="unit-price"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={500}
                  value={form.unitPrice}
                  onChange={(event) => update("unitPrice", event.target.value)}
                  placeholder="Contoh: 385000"
                  aria-invalid={Boolean(errors.unitPrice)}
                  aria-describedby={
                    errors.unitPrice ? "unit-price-error" : undefined
                  }
                  className={inputClass(errors.unitPrice)}
                />
                <FieldError id="unit-price-error" message={errors.unitPrice} />
                {catalogMatch && (
                  <p className="mt-1 text-[10px] font-medium text-emerald-700">
                    Produk katalog — harga {formatCurrency(catalogMatch.price)} terisi otomatis.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <SectionTitle step="03" title="Pembayaran & catatan" />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="dp">Nominal DP diterima (Rp)</Label>
                  <div className="mb-1.5 flex gap-1.5">
                    <button
                      type="button"
                      disabled={total <= 0}
                      onClick={() => update("dp", String(Math.round(total / 2)))}
                      className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-600 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      50%
                    </button>
                    <button
                      type="button"
                      disabled={total <= 0}
                      onClick={() => update("dp", String(total))}
                      className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-600 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Lunas
                    </button>
                  </div>
                </div>
                <input
                  id="dp"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={500}
                  value={form.dp}
                  onChange={(event) => update("dp", event.target.value)}
                  placeholder="Contoh: 150000"
                  aria-invalid={Boolean(errors.dp)}
                  aria-describedby={errors.dp ? "dp-error" : undefined}
                  className={inputClass(errors.dp)}
                />
                <FieldError id="dp-error" message={errors.dp} />
              </div>

              <div>
                <Label htmlFor="notes" optional>
                  Catatan tambahan
                </Label>
                <textarea
                  id="notes"
                  value={form.notes}
                  onChange={(event) => update("notes", event.target.value)}
                  placeholder="Permintaan khusus, tenggat, atau info pengiriman"
                  rows={2}
                  className="min-h-[40px] w-full resize-y rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream text-forest">
                <WalletIcon className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-semibold text-forest">
                Ringkasan pesanan
              </h2>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">Total harga</span>
                <span className="font-semibold text-zinc-900">
                  {formatCurrency(total)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">DP diterima</span>
                <span className="font-semibold text-zinc-900">
                  {formatCurrency(dp)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-dashed border-zinc-200 pt-2">
                <span className="font-medium text-zinc-600">Sisa pelunasan</span>
                <span
                  className={`text-sm font-bold ${
                    remaining === 0 && total > 0
                      ? "text-emerald-700"
                      : "text-terracotta"
                  }`}
                >
                  {formatCurrency(Math.max(total - dp, 0))}
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
                <div
                  className={`h-full rounded-full ${
                    paidPct === 100 ? "bg-emerald-500" : "bg-terracotta"
                  }`}
                  style={{ width: `${paidPct}%` }}
                />
              </div>
              <span className="text-[10px] font-medium text-zinc-400">
                {paidPct}%
              </span>
            </div>

            <p className="mt-3 rounded-lg bg-[#FAF8F3] px-2.5 py-2 text-[10px] leading-relaxed text-zinc-500">
              Sisa pelunasan dihitung otomatis dari total harga dikurangi DP.
              Status awal pesanan adalah{" "}
              <strong className="text-zinc-700">DP</strong>. Setelah disimpan,
              pesanan langsung tampil di tabel Pesanan PO.
            </p>

            {Object.keys(errors).length > 0 && (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[10px] font-medium text-red-700">
                Periksa kembali kolom bertanda merah sebelum menyimpan.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                "Menyimpan..."
              ) : (
                <>
                  <CheckIcon className="h-4 w-4" />
                  Simpan Pesanan
                </>
              )}
            </button>
            <Link
              href="/pesanan"
              className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-50"
            >
              Batal
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
