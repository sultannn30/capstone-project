"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { CATALOG_PRODUCTS, findCatalogProduct } from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
import { SESSION_LABEL } from "@/lib/orders";
import { compressProofImage } from "@/lib/proof-image";
import {
  PUBLIC_FIELD_IDS,
  PUBLIC_FORM_INITIAL,
  computePublicTotal,
  toPublicPayload,
  validatePublicOrder,
} from "@/lib/public-order";
import type {
  PublicOrderFormErrors,
  PublicOrderFormField,
  PublicOrderFormValues,
  SubmissionCreateResponse,
} from "@/lib/types";
import {
  ArrowLeftIcon,
  CheckIcon,
  SparklesIcon,
  TrashIcon,
  UploadIcon,
  WalletIcon,
} from "./icons";


type SubmissionResult = {
  reference: string;
  customerName: string;
  product: string;
  quantity: number;
  total: number;
  hasProof: boolean;
};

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

function inputClass(error?: string): string {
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

function SuccessCard({
  result,
  onReset,
}: {
  result: SubmissionResult;
  onReset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-[0_10px_40px_rgba(16,24,20,0.06)]">
        <div className="bg-emerald-50 px-6 py-8 text-center sm:px-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
            <CheckIcon className="h-7 w-7" />
          </span>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Pengajuan terkirim
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-forest sm:text-3xl">
            Terima kasih, {result.customerName}!
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-600">
            Pesanan kamu sudah masuk ke dashboard pemilik chiessewby. Kami akan
            menghubungi lewat kontak yang kamu isi untuk konfirmasi.
          </p>
        </div>

        <div className="px-6 py-6 sm:px-10">
          <div className="flex items-center justify-between rounded-xl bg-[#FAF8F3] px-4 py-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
              Kode pengajuan
            </span>
            <span className="font-mono text-sm font-bold text-forest">
              {result.reference}
            </span>
          </div>

          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-zinc-500">Produk</dt>
              <dd className="text-right font-semibold text-zinc-900">
                {result.product}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-zinc-500">Kuantitas</dt>
              <dd className="font-semibold text-zinc-900">
                {result.quantity} pcs
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-zinc-500">Total harga produk</dt>
              <dd className="font-semibold text-zinc-900">
                {formatCurrency(result.total)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-dashed border-zinc-200 pt-2.5">
              <dt className="text-zinc-500">Bukti pembayaran</dt>
              <dd
                className={`font-semibold ${
                  result.hasProof ? "text-emerald-700" : "text-zinc-500"
                }`}
              >
                {result.hasProof ? "Terlampir" : "Tidak dilampirkan"}
              </dd>
            </div>
          </dl>

          <p className="mt-5 rounded-xl bg-sky-50 px-3 py-2.5 text-[11px] leading-relaxed text-sky-800 ring-1 ring-inset ring-sky-100">
            Total di atas belum termasuk ongkos kirim. Pemilik akan
            mengonfirmasi total akhir, ongkir, dan instruksi pembayaran lewat
            chat.
          </p>

          <button
            type="button"
            onClick={onReset}
            className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Isi pesanan lain
          </button>
        </div>
      </div>
    </div>
  );
}

export function PublicOrderForm({
  formSwitcher,
}: {
  formSwitcher?: ReactNode;
}) {
  const [form, setForm] = useState<PublicOrderFormValues>(PUBLIC_FORM_INITIAL);
  const [errors, setErrors] = useState<PublicOrderFormErrors>({});
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [proofName, setProofName] = useState("");
  const [proofError, setProofError] = useState<string | null>(null);
  const [processingProof, setProcessingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const selectedProduct = findCatalogProduct(form.product);
  const total = computePublicTotal(form);

  function update(field: PublicOrderFormField, value: string): void {
    setForm((previous) => ({ ...previous, [field]: value }));
    setServerMessage(null);
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  async function handleProofChange(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setProofError(null);
    setProcessingProof(true);

    try {
      const dataUrl = await compressProofImage(file);
      update("proofImage", dataUrl);
      setProofName(file.name);
    } catch (error) {
      setProofName("");
      setProofError(
        error instanceof Error ? error.message : "Gagal memproses gambar.",
      );
    } finally {
      setProcessingProof(false);
    }
  }

  function removeProof(): void {
    update("proofImage", "");
    setProofName("");
    setProofError(null);
  }

  function resetForm(): void {
    setForm(PUBLIC_FORM_INITIAL);
    setErrors({});
    setServerMessage(null);
    setProofName("");
    setProofError(null);
    setResult(null);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    const nextErrors = validatePublicOrder(form);
    setErrors(nextErrors);
    setServerMessage(null);

    const firstInvalid = Object.keys(nextErrors)[0] as
      | PublicOrderFormField
      | undefined;

    if (firstInvalid) {
      document.getElementById(PUBLIC_FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    const payload = toPublicPayload(form);
    setSubmitting(true);

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as SubmissionCreateResponse;

      if (!data.ok) {
        setServerMessage(data.message);
        if (data.errors) setErrors(data.errors as PublicOrderFormErrors);
        return;
      }

      if (!response.ok) {
        setServerMessage("Pengajuan gagal dikirim. Coba lagi sebentar.");
        return;
      }

      setResult({
        reference: data.reference,
        customerName: payload.customerName,
        product: payload.product,
        quantity: payload.quantity,
        total: payload.quantity * payload.unitPrice,
        hasProof: Boolean(payload.proofImage),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerMessage(
        "Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-zinc-900">
      <header className="bg-forest text-white">
        <div className="mx-auto flex max-w-5xl items-center px-4 py-3.5 sm:px-6">
          <Link href="/form" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream shadow-sm">
              <Image
                src="/kriyatrack-k-logo.png"
                alt="KriyaTrack"
                width={26}
                height={26}
                className="h-6 w-6 object-contain"
              />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-tight">
                KriyaTrack
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">
                chiessewby • Open PO
              </span>
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {formSwitcher && <div className="mb-6">{formSwitcher}</div>}
        {result ? (
          <SuccessCard result={result} onReset={resetForm} />
        ) : (
          <>
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-terracotta/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-terracotta ring-1 ring-inset ring-terracotta/15">
                <SparklesIcon className="h-3 w-3" />
                {SESSION_LABEL}
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-forest sm:text-4xl">
                Formulir Pesanan Custom
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600">
                Isi data di bawah untuk memesan produk chiessewby. Setelah
                form dikirim, pemilik akan menghubungi lewat WhatsApp atau
                Instagram untuk konfirmasi total akhir dan pembayaran.
              </p>

              <ul className="mt-4 flex flex-wrap gap-2">
                {[
                  "Made to order",
                  "Bukti bayar opsional",
                  "Konfirmasi via chat",
                ].map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-600 ring-1 ring-inset ring-zinc-200"
                  >
                    <CheckIcon className="h-3 w-3 text-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
            >
              <div className="space-y-4">
                <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
                  <SectionTitle step="01" title="Data pelanggan" />
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Label htmlFor={PUBLIC_FIELD_IDS.customerName}>
                        Nama lengkap
                      </Label>
                      <input
                        id={PUBLIC_FIELD_IDS.customerName}
                        type="text"
                        value={form.customerName}
                        onChange={(event) =>
                          update("customerName", event.target.value)
                        }
                        placeholder="Contoh: Sinta Maharani"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.customerName)}
                        aria-describedby={
                          errors.customerName
                            ? "public-customer-name-error"
                            : undefined
                        }
                        className={inputClass(errors.customerName)}
                      />
                      <FieldError
                        id="public-customer-name-error"
                        message={errors.customerName}
                      />
                    </div>

                    <div>
                      <Label htmlFor={PUBLIC_FIELD_IDS.contact}>
                        WhatsApp / Instagram
                      </Label>
                      <input
                        id={PUBLIC_FIELD_IDS.contact}
                        type="text"
                        value={form.contact}
                        onChange={(event) =>
                          update("contact", event.target.value)
                        }
                        placeholder="0812-3456-7890 atau @username"
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.contact)}
                        aria-describedby={
                          errors.contact ? "public-contact-error" : undefined
                        }
                        className={inputClass(errors.contact)}
                      />
                      <FieldError
                        id="public-contact-error"
                        message={errors.contact}
                      />
                    </div>

                    <div>
                      <Label htmlFor={PUBLIC_FIELD_IDS.shippingAddress}>
                        Alamat pengiriman
                      </Label>
                      <input
                        id={PUBLIC_FIELD_IDS.shippingAddress}
                        type="text"
                        value={form.shippingAddress}
                        onChange={(event) =>
                          update("shippingAddress", event.target.value)
                        }
                        placeholder="Jalan, nomor, kota, kode pos"
                        autoComplete="street-address"
                        aria-invalid={Boolean(errors.shippingAddress)}
                        aria-describedby={
                          errors.shippingAddress
                            ? "public-shipping-address-error"
                            : undefined
                        }
                        className={inputClass(errors.shippingAddress)}
                      />
                      <FieldError
                        id="public-shipping-address-error"
                        message={errors.shippingAddress}
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
                  <SectionTitle step="02" title="Detail pesanan" />
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Label htmlFor={PUBLIC_FIELD_IDS.product}>Produk</Label>
                      <select
                        id={PUBLIC_FIELD_IDS.product}
                        value={form.product}
                        onChange={(event) =>
                          update("product", event.target.value)
                        }
                        aria-invalid={Boolean(errors.product)}
                        aria-describedby={
                          errors.product ? "public-product-error" : undefined
                        }
                        className={inputClass(errors.product)}
                      >
                        <option value="">Pilih produk…</option>
                        {CATALOG_PRODUCTS.map((product) => (
                          <option key={product.slug} value={product.name}>
                            {product.name} — {formatCurrency(product.price)}
                          </option>
                        ))}
                      </select>
                      <FieldError
                        id="public-product-error"
                        message={errors.product}
                      />

                      {selectedProduct && (
                        <div className="mt-2 flex items-start gap-2 rounded-lg bg-[#FAF8F3] px-2.5 py-2">
                          <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                          <p className="text-[10px] leading-relaxed text-zinc-500">
                            {selectedProduct.detail}{" "}
                            <strong className="text-zinc-700">
                              Harga satuan {formatCurrency(selectedProduct.price)}
                            </strong>
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <Label htmlFor={PUBLIC_FIELD_IDS.variant} optional>
                        Spesifikasi custom
                      </Label>
                      <input
                        id={PUBLIC_FIELD_IDS.variant}
                        type="text"
                        value={form.variant}
                        onChange={(event) =>
                          update("variant", event.target.value)
                        }
                        placeholder="Ukuran, warna, bordir, dll."
                        className={inputClass(errors.variant)}
                      />
                      <FieldError
                        id="public-variant-error"
                        message={errors.variant}
                      />
                    </div>

                    <div>
                      <Label htmlFor={PUBLIC_FIELD_IDS.quantity}>
                        Kuantitas
                      </Label>
                      <input
                        id={PUBLIC_FIELD_IDS.quantity}
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={50}
                        step={1}
                        value={form.quantity}
                        onChange={(event) =>
                          update("quantity", event.target.value)
                        }
                        aria-invalid={Boolean(errors.quantity)}
                        aria-describedby={
                          errors.quantity ? "public-quantity-error" : undefined
                        }
                        className={inputClass(errors.quantity)}
                      />
                      <FieldError
                        id="public-quantity-error"
                        message={errors.quantity}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Label htmlFor={PUBLIC_FIELD_IDS.notes} optional>
                        Catatan tambahan
                      </Label>
                      <textarea
                        id={PUBLIC_FIELD_IDS.notes}
                        value={form.notes}
                        onChange={(event) =>
                          update("notes", event.target.value)
                        }
                        placeholder="Permintaan khusus, tenggat, atau info pengiriman"
                        rows={2}
                        className="min-h-[40px] w-full resize-y rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
                      />
                      <FieldError
                        id="public-notes-error"
                        message={errors.notes}
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
                  <SectionTitle step="03" title="Bukti pembayaran" />
                  <p className="-mt-2 mb-3 text-[10px] leading-relaxed text-zinc-400">
                    Opsional. Unggah screenshot bukti transfer agar pemilik bisa
                    memverifikasi lebih cepat.
                  </p>

                  <div className="rounded-xl border border-dashed border-zinc-300 bg-[#FAF8F3] p-3">
                    <label
                      htmlFor={PUBLIC_FIELD_IDS.proofImage}
                      className="flex cursor-pointer items-center gap-2.5"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-forest ring-1 ring-zinc-200">
                        <UploadIcon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-zinc-700">
                          {processingProof
                            ? "Memproses gambar…"
                            : "Pilih gambar bukti"}
                        </span>
                        <span className="block text-[10px] text-zinc-400">
                          JPG, PNG, atau WebP • maks. 5 MB
                        </span>
                      </span>
                    </label>
                    <input
                      id={PUBLIC_FIELD_IDS.proofImage}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProofChange}
                      disabled={processingProof}
                      className="sr-only"
                    />
                  </div>

                  <FieldError
                    id="public-proof-error"
                    message={proofError ?? errors.proofImage}
                  />

                  {form.proofImage && (
                    <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-2">
                      <Image
                        src={form.proofImage}
                        alt="Pratinjau bukti pembayaran"
                        width={320}
                        height={200}
                        unoptimized
                        className="h-14 w-14 rounded-lg border border-emerald-200 bg-white object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-semibold text-zinc-700">
                          {proofName || "bukti-pembayaran.jpg"}
                        </p>
                        <p className="text-[10px] text-emerald-700">
                          Gambar siap dilampirkan
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={removeProof}
                        aria-label="Hapus bukti pembayaran"
                        title="Hapus bukti"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white hover:text-red-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  )}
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
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-zinc-500">Produk</span>
                      <span className="max-w-[160px] text-right font-semibold text-zinc-900">
                        {selectedProduct?.name ?? "Belum dipilih"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-zinc-500">Kuantitas</span>
                      <span className="font-semibold text-zinc-900">
                        {form.quantity || 0} pcs
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-dashed border-zinc-200 pt-2">
                      <span className="text-zinc-500">Total harga produk</span>
                      <span className="font-semibold text-zinc-900">
                        {formatCurrency(total)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-zinc-500">Bukti pembayaran</span>
                      <span
                        className={`font-semibold ${
                          form.proofImage ? "text-emerald-700" : "text-zinc-500"
                        }`}
                      >
                        {form.proofImage ? "Terlampir" : "Belum ada"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 rounded-lg bg-[#FAF8F3] px-2.5 py-2 text-[10px] leading-relaxed text-zinc-500">
                    Total belum termasuk ongkir. DP, ongkir, dan instruksi
                    pembayaran akan dikonfirmasi pemilik lewat chat.
                  </p>

                  {serverMessage && (
                    <p
                      role="alert"
                      className="mt-3 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[10px] font-medium text-red-700"
                    >
                      {serverMessage}
                    </p>
                  )}

                  {Object.keys(errors).length > 0 && !serverMessage && (
                    <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[10px] font-medium text-red-700">
                      Periksa kembali kolom bertanda merah sebelum mengirim.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || processingProof}
                    className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      "Mengirim…"
                    ) : (
                      <>
                        <CheckIcon className="h-4 w-4" />
                        Kirim Pesanan
                      </>
                    )}
                  </button>

                  <p className="mt-2.5 text-center text-[10px] leading-relaxed text-zinc-400">
                    Dengan mengirim form, kamu setuju dihubungi untuk konfirmasi
                    pesanan.
                  </p>
                </div>
              </aside>
            </form>
          </>
        )}
      </main>

      <footer className="border-t border-zinc-200/70 py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-center text-[10px] text-zinc-400 sm:flex-row sm:px-6 sm:text-left">
          <p>
            © 2026 chiessewby • Sistem demo KriyaTrack. Semua data bersifat
            dummy.
          </p>
          <p className="font-mono">form publik • /form</p>
        </div>
      </footer>
    </div>
  );
}
