"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { validateBatchAnswers } from "@/lib/batch";
import { formatCurrency, formatShortDate } from "@/lib/format";
import { isValidProofImage } from "@/lib/public-order";
import { compressProofImage } from "@/lib/proof-image";
import type {
  BatchField,
  OrderBatch,
  SubmissionCreateResponse,
} from "@/lib/types";
import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronRightIcon,
  SparklesIcon,
  TrashIcon,
  UploadIcon,
  WalletIcon,
} from "./icons";

type FormValues = {
  customerName: string;
  contact: string;
  shippingAddress: string;
  productId: string;
  variant: string;
  quantity: string;
  notes: string;
  proofImage: string;
};

type SubmitResult = {
  reference: string;
  customerName: string;
  batchTitle: string;
  product: string;
  quantity: number;
  total: number;
  hasProof: boolean;
};

const INITIAL_VALUES: FormValues = {
  customerName: "",
  contact: "",
  shippingAddress: "",
  productId: "",
  variant: "",
  quantity: "1",
  notes: "",
  proofImage: "",
};

const CORE_FIELD_IDS: Record<string, string> = {
  customerName: "batch-customer-name",
  contact: "batch-contact",
  shippingAddress: "batch-shipping-address",
  productId: "batch-product",
  quantity: "batch-quantity",
  proofImage: "batch-proof",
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

function AnswerField({
  field,
  value,
  error,
  onChange,
}: {
  field: BatchField;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const id = `batch-answer-${field.id}`;
  const errorId = `${id}-error`;

  return (
    <div className={field.type === "textarea" ? "sm:col-span-2" : undefined}>
      <Label htmlFor={id} optional={!field.required}>
        {field.label}
      </Label>

      {field.type === "textarea" ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          rows={3}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="min-h-[80px] w-full resize-y rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
        />
      ) : field.type === "select" ? (
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={inputClass(error)}
        >
          <option value="">Pilih {field.label.toLowerCase()}…</option>
          {(field.options ?? []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={
            field.type === "number"
              ? "number"
              : field.type === "date"
                ? "date"
                : "text"
          }
          inputMode={field.type === "number" ? "decimal" : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={inputClass(error)}
        />
      )}

      <FieldError id={errorId} message={error} />
    </div>
  );
}

function SuccessCard({
  result,
  onReset,
}: {
  result: SubmitResult;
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
            Pesananmu untuk batch <strong>{result.batchTitle}</strong> sudah masuk
            ke dashboard pemilik chiessewby. Kami akan menghubungi lewat kontak
            yang kamu isi.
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
              <dt className="text-zinc-500">Batch</dt>
              <dd className="text-right font-semibold text-zinc-900">
                {result.batchTitle}
              </dd>
            </div>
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
            Total di atas belum termasuk ongkir. Pemilik akan mengonfirmasi total
            akhir, DP, ongkir, dan instruksi pembayaran lewat chat.
          </p>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Isi pesanan lain
            </button>
            <Link
              href="/form"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-600 transition hover:border-forest/30 hover:text-forest"
            >
              Lihat form lain
              <ChevronRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ClosedCard({ batch }: { batch: OrderBatch }) {
  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-[0_1px_2px_rgba(16,24,20,0.04)]">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <SparklesIcon className="h-6 w-6" />
        </span>
        <h1 className="mt-3 text-lg font-bold text-forest">{batch.title}</h1>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          Form batch ini sudah ditutup, jadi pesanan baru tidak bisa dikirim.
          Hubungi pemilik chiessewby untuk info batch berikutnya.
        </p>
        {batch.description && (
          <p className="mt-3 rounded-xl bg-[#FAF8F3] px-3 py-2 text-[11px] leading-relaxed text-zinc-500">
            {batch.description}
          </p>
        )}
        <Link
          href="/form"
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition hover:bg-forest-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Buka form umum
        </Link>
      </div>
    </div>
  );
}

export function BatchOrderForm({
  batch,
  formSwitcher,
}: {
  batch: OrderBatch;
  formSwitcher?: ReactNode;
}) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [proofName, setProofName] = useState("");
  const [proofError, setProofError] = useState<string | null>(null);
  const [processingProof, setProcessingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  const selectedProduct =
    batch?.products.find((product) => product.id === values.productId) ?? null;
  const quantity = Number(values.quantity) || 0;
  const total = selectedProduct ? selectedProduct.price * quantity : 0;
  const closed = batch ? batch.status !== "open" : false;

  function update(field: keyof FormValues, value: string): void {
    setValues((previous) => ({ ...previous, [field]: value }));
    setServerMessage(null);
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function updateAnswer(fieldId: string, value: string): void {
    setAnswers((previous) => ({ ...previous, [fieldId]: value }));
    setServerMessage(null);
    setErrors((previous) => {
      if (!previous[fieldId]) return previous;
      const next = { ...previous };
      delete next[fieldId];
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
    setValues(INITIAL_VALUES);
    setAnswers({});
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
    if (!batch) return;

    const nextErrors: Record<string, string> = {};

    if (values.customerName.trim().length < 2) {
      nextErrors.customerName = "Nama minimal 2 karakter.";
    }
    if (!values.contact.trim()) {
      nextErrors.contact = "Nomor WhatsApp atau Instagram wajib diisi.";
    }
    if (values.shippingAddress.trim().length < 8) {
      nextErrors.shippingAddress = "Alamat pengiriman terlalu singkat.";
    }
    if (!selectedProduct) {
      nextErrors.productId = "Pilih produk dari daftar batch.";
    }

    const parsedQuantity = Number(values.quantity);
    if (
      !values.quantity.trim() ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity <= 0
    ) {
      nextErrors.quantity = "Kuantitas harus bilangan bulat lebih dari 0.";
    } else if (parsedQuantity > 50) {
      nextErrors.quantity = "Untuk pesanan di atas 50 pcs, hubungi kami langsung.";
    }

    if (values.proofImage && !isValidProofImage(values.proofImage)) {
      nextErrors.proofImage =
        "Bukti tidak valid. Gunakan gambar JPG, PNG, atau WebP.";
    }

    const answerValidation = validateBatchAnswers(
      batch,
      Object.entries(answers).map(([fieldId, value]) => ({ fieldId, value })),
    );
    Object.assign(nextErrors, answerValidation.errors);

    setErrors(nextErrors);
    setServerMessage(null);

    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      const targetId =
        CORE_FIELD_IDS[firstInvalid] ?? `batch-answer-${firstInvalid}`;
      document.getElementById(targetId)?.focus();
      return;
    }

    const payload = {
      batchSlug: batch.slug,
      customerName: values.customerName.trim(),
      contact: values.contact.trim(),
      shippingAddress: values.shippingAddress.trim(),
      productId: values.productId,
      variant: values.variant.trim(),
      quantity: parsedQuantity,
      notes: values.notes.trim() || undefined,
      proofImage: values.proofImage || undefined,
      answers: Object.entries(answers)
        .map(([fieldId, value]) => ({ fieldId, value: value.trim() }))
        .filter((answer) => answer.value.length > 0),
    };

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
        if (data.errors) setErrors(data.errors);
        return;
      }

      if (!response.ok) {
        setServerMessage("Pengajuan gagal dikirim. Coba lagi sebentar.");
        return;
      }

      setResult({
        reference: data.reference,
        customerName: payload.customerName,
        batchTitle: batch.title,
        product: selectedProduct?.name ?? payload.productId,
        quantity: parsedQuantity,
        total: parsedQuantity * (selectedProduct?.price ?? 0),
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
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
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
                chiessewby • Form Batch
              </span>
            </span>
          </Link>

          {batch && (
            <span className="hidden max-w-[220px] truncate rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/70 sm:block">
              {batch.title}
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {formSwitcher && <div className="mb-6">{formSwitcher}</div>}
        {result ? (
          <SuccessCard result={result} onReset={resetForm} />
        ) : closed ? (
          <ClosedCard batch={batch} />
        ) : (
          <>
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-terracotta/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-terracotta ring-1 ring-inset ring-terracotta/15">
                <SparklesIcon className="h-3 w-3" />
                Form batch custom
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-forest sm:text-4xl">
                {batch.title}
              </h1>
              {batch.description && (
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600">
                  {batch.description}
                </p>
              )}

              <ul className="mt-4 flex flex-wrap gap-2">
                <li className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-600 ring-1 ring-inset ring-zinc-200">
                  <CheckIcon className="h-3 w-3 text-emerald-600" />
                  {batch.products.length} produk batch
                </li>
                {batch.fields.length > 0 && (
                  <li className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-600 ring-1 ring-inset ring-zinc-200">
                    <CheckIcon className="h-3 w-3 text-emerald-600" />
                    {batch.fields.length} pertanyaan custom
                  </li>
                )}
                {batch.deadline && (
                  <li className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-600 ring-1 ring-inset ring-zinc-200">
                    <CheckIcon className="h-3 w-3 text-emerald-600" />
                    Tutup {formatShortDate(batch.deadline)}
                  </li>
                )}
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
                      <Label htmlFor="batch-customer-name">Nama lengkap</Label>
                      <input
                        id="batch-customer-name"
                        type="text"
                        value={values.customerName}
                        onChange={(event) =>
                          update("customerName", event.target.value)
                        }
                        placeholder="Contoh: Sinta Maharani"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.customerName)}
                        aria-describedby={
                          errors.customerName
                            ? "batch-customer-name-error"
                            : undefined
                        }
                        className={inputClass(errors.customerName)}
                      />
                      <FieldError
                        id="batch-customer-name-error"
                        message={errors.customerName}
                      />
                    </div>

                    <div>
                      <Label htmlFor="batch-contact">WhatsApp / Instagram</Label>
                      <input
                        id="batch-contact"
                        type="text"
                        value={values.contact}
                        onChange={(event) =>
                          update("contact", event.target.value)
                        }
                        placeholder="0812-3456-7890 atau @username"
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.contact)}
                        aria-describedby={
                          errors.contact ? "batch-contact-error" : undefined
                        }
                        className={inputClass(errors.contact)}
                      />
                      <FieldError
                        id="batch-contact-error"
                        message={errors.contact}
                      />
                    </div>

                    <div>
                      <Label htmlFor="batch-shipping-address">
                        Alamat pengiriman
                      </Label>
                      <input
                        id="batch-shipping-address"
                        type="text"
                        value={values.shippingAddress}
                        onChange={(event) =>
                          update("shippingAddress", event.target.value)
                        }
                        placeholder="Jalan, nomor, kota, kode pos"
                        autoComplete="street-address"
                        aria-invalid={Boolean(errors.shippingAddress)}
                        aria-describedby={
                          errors.shippingAddress
                            ? "batch-shipping-address-error"
                            : undefined
                        }
                        className={inputClass(errors.shippingAddress)}
                      />
                      <FieldError
                        id="batch-shipping-address-error"
                        message={errors.shippingAddress}
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
                  <SectionTitle step="02" title="Detail pesanan" />
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Label htmlFor="batch-product">Produk batch</Label>
                      <select
                        id="batch-product"
                        value={values.productId}
                        onChange={(event) =>
                          update("productId", event.target.value)
                        }
                        aria-invalid={Boolean(errors.productId)}
                        aria-describedby={
                          errors.productId ? "batch-product-error" : undefined
                        }
                        className={inputClass(errors.productId)}
                      >
                        <option value="">Pilih produk…</option>
                        {batch.products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name} — {formatCurrency(product.price)}
                          </option>
                        ))}
                      </select>
                      <FieldError
                        id="batch-product-error"
                        message={errors.productId}
                      />

                      {selectedProduct?.description && (
                        <div className="mt-2 flex items-start gap-2 rounded-lg bg-[#FAF8F3] px-2.5 py-2">
                          <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                          <p className="text-[10px] leading-relaxed text-zinc-500">
                            {selectedProduct.description}{" "}
                            <strong className="text-zinc-700">
                              Harga satuan{" "}
                              {formatCurrency(selectedProduct.price)}
                            </strong>
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="batch-variant" optional>
                        Spesifikasi custom
                      </Label>
                      <input
                        id="batch-variant"
                        type="text"
                        value={values.variant}
                        onChange={(event) =>
                          update("variant", event.target.value)
                        }
                        placeholder="Ukuran, warna, bordir, dll."
                        className={inputClass(errors.variant)}
                      />
                      <FieldError
                        id="batch-variant-error"
                        message={errors.variant}
                      />
                    </div>

                    <div>
                      <Label htmlFor="batch-quantity">Kuantitas</Label>
                      <input
                        id="batch-quantity"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={50}
                        step={1}
                        value={values.quantity}
                        onChange={(event) =>
                          update("quantity", event.target.value)
                        }
                        aria-invalid={Boolean(errors.quantity)}
                        aria-describedby={
                          errors.quantity ? "batch-quantity-error" : undefined
                        }
                        className={inputClass(errors.quantity)}
                      />
                      <FieldError
                        id="batch-quantity-error"
                        message={errors.quantity}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Label htmlFor="batch-notes" optional>
                        Catatan tambahan
                      </Label>
                      <textarea
                        id="batch-notes"
                        value={values.notes}
                        onChange={(event) =>
                          update("notes", event.target.value)
                        }
                        placeholder="Permintaan khusus, tenggat, atau info pengiriman"
                        rows={2}
                        className="min-h-[40px] w-full resize-y rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
                      />
                      <FieldError
                        id="batch-notes-error"
                        message={errors.notes}
                      />
                    </div>
                  </div>
                </section>

                {batch.fields.length > 0 && (
                  <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
                    <SectionTitle step="03" title="Pertanyaan batch" />
                    <p className="-mt-2 mb-3 text-[10px] leading-relaxed text-zinc-400">
                      Pertanyaan ini dibuat khusus oleh pemilik untuk batch{" "}
                      {batch.title}.
                    </p>
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      {batch.fields.map((field) => (
                        <AnswerField
                          key={field.id}
                          field={field}
                          value={answers[field.id] ?? ""}
                          error={errors[field.id]}
                          onChange={(value) => updateAnswer(field.id, value)}
                        />
                      ))}
                    </div>
                  </section>
                )}

                <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] sm:p-5">
                  <SectionTitle
                    step={batch.fields.length > 0 ? "04" : "03"}
                    title="Bukti pembayaran"
                  />
                  <p className="-mt-2 mb-3 text-[10px] leading-relaxed text-zinc-400">
                    Opsional. Unggah screenshot bukti transfer agar pemilik bisa
                    memverifikasi lebih cepat.
                  </p>

                  <div className="rounded-xl border border-dashed border-zinc-300 bg-[#FAF8F3] p-3">
                    <label
                      htmlFor="batch-proof"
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
                      id="batch-proof"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProofChange}
                      disabled={processingProof}
                      className="sr-only"
                    />
                  </div>

                  <FieldError
                    id="batch-proof-error"
                    message={proofError ?? errors.proofImage}
                  />

                  {values.proofImage && (
                    <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-2">
                      <Image
                        src={values.proofImage}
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
                      Ringkasan batch
                    </h2>
                  </div>

                  <p className="mt-2 truncate rounded-lg bg-[#FAF8F3] px-2.5 py-1.5 text-[10px] font-semibold text-zinc-600">
                    {batch.title}
                  </p>

                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-zinc-500">Produk</span>
                      <span className="max-w-[160px] text-right font-semibold text-zinc-900">
                        {selectedProduct?.name ?? "Belum dipilih"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-zinc-500">Kuantitas</span>
                      <span className="font-semibold text-zinc-900">
                        {values.quantity || 0} pcs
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
                          values.proofImage
                            ? "text-emerald-700"
                            : "text-zinc-500"
                        }`}
                      >
                        {values.proofImage ? "Terlampir" : "Belum ada"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 rounded-lg bg-[#FAF8F3] px-2.5 py-2 text-[10px] leading-relaxed text-zinc-500">
                    Total belum termasuk ongkir. DP, ongkir, dan instruksi
                    pembayaran dikonfirmasi pemilik lewat chat.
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

                  <Link
                    href="/form"
                    className="mt-2.5 flex items-center justify-center gap-1 text-[10px] font-semibold text-zinc-400 transition hover:text-forest"
                  >
                    Pesan di luar batch ini? Buka form umum
                    <ChevronRightIcon className="h-3 w-3" />
                  </Link>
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
          <p className="font-mono">form batch • /form?batch={batch.slug}</p>
        </div>
      </footer>
    </div>
  );
}
