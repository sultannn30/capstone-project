import { findCatalogProduct } from "./catalog";
import {
  validateBatchAnswers,
  type BatchAnswerInput,
} from "./batch";
import { isValidProofImage, MAX_PROOF_DATA_URL_LENGTH } from "./public-order";
import type {
  OrderBatch,
  PublicOrderPayload,
} from "./types";

type ParseSuccess = { ok: true; payload: PublicOrderPayload };

type ParseFailure = {
  ok: false;
  message: string;
  errors: Record<string, string>;
};

export type ParsePublicPayloadResult = ParseSuccess | ParseFailure;

const LIMITS = {
  customerName: 80,
  contact: 60,
  shippingAddress: 240,
  variant: 160,
  notes: 500,
} as const;

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function fail(
  message: string,
  errors: Record<string, string>,
): ParseFailure {
  return { ok: false, message, errors };
}

/**
 * Validasi sisi server untuk pengajuan form publik. Harga selalu diambil dari
 * katalog, sehingga nominal yang dikirim klien tidak bisa dimanipulasi.
 */
export function parsePublicPayload(
  value: unknown,
): ParsePublicPayloadResult {
  if (!value || typeof value !== "object") {
    return fail("Data pesanan tidak valid.", {
      customerName: "Data pesanan tidak valid.",
    });
  }

  const record = value as Record<string, unknown>;

  const customerName = readText(record.customerName);
  const contact = readText(record.contact);
  const shippingAddress = readText(record.shippingAddress);
  const variant = readText(record.variant);
  const notes = readText(record.notes);
  const proofImage = readText(record.proofImage);
  const product = findCatalogProduct(readText(record.product));
  const quantity = Number(record.quantity);

  const errors: Record<string, string> = {};

  if (!customerName) {
    errors.customerName = "Nama wajib diisi.";
  } else if (customerName.length > LIMITS.customerName) {
    errors.customerName = `Nama maksimal ${LIMITS.customerName} karakter.`;
  }

  if (!contact) {
    errors.contact = "Kontak wajib diisi.";
  } else if (contact.length > LIMITS.contact) {
    errors.contact = `Kontak maksimal ${LIMITS.contact} karakter.`;
  }

  if (!shippingAddress) {
    errors.shippingAddress = "Alamat pengiriman wajib diisi.";
  } else if (shippingAddress.length > LIMITS.shippingAddress) {
    errors.shippingAddress = `Alamat maksimal ${LIMITS.shippingAddress} karakter.`;
  }

  if (!product) {
    errors.product = "Produk tidak dikenali.";
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    errors.quantity = "Kuantitas harus bilangan bulat lebih dari 0.";
  } else if (quantity > 50) {
    errors.quantity = "Kuantitas maksimal 50 pcs per pengajuan.";
  }

  if (variant.length > LIMITS.variant) {
    errors.variant = `Spesifikasi maksimal ${LIMITS.variant} karakter.`;
  }

  if (notes.length > LIMITS.notes) {
    errors.notes = `Catatan maksimal ${LIMITS.notes} karakter.`;
  }

  if (proofImage) {
    if (proofImage.length > MAX_PROOF_DATA_URL_LENGTH) {
      errors.proofImage = "Ukuran bukti pembayaran terlalu besar.";
    } else if (!isValidProofImage(proofImage)) {
      errors.proofImage = "Format bukti pembayaran tidak didukung.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return fail("Periksa kembali data pesanan.", errors);
  }

  // Produk sudah dipastikan ada oleh pengecekan di atas.
  const chosen = product as NonNullable<typeof product>;

  return {
    ok: true,
    payload: {
      customerName,
      contact,
      shippingAddress,
      product: chosen.name,
      variant,
      quantity,
      unitPrice: chosen.price,
      // DP tidak lagi diisi pelanggan; pemilik mencatatnya saat konfirmasi.
      dp: 0,
      notes: notes || undefined,
      proofImage: proofImage || undefined,
    },
  };
}

export type BatchSubmissionInput = {
  batchSlug: string;
  customerName: string;
  contact: string;
  shippingAddress: string;
  productId: string;
  variant: string;
  quantity: number;
  notes: string;
  proofImage: string;
  answers: BatchAnswerInput[];
};

export type ParseBatchSubmissionResult =
  | { ok: true; input: BatchSubmissionInput }
  | ParseFailure;

export type BatchResolution =
  | { ok: true; payload: PublicOrderPayload }
  | {
      ok: false;
      status: 404 | 409 | 422;
      message: string;
      errors?: Record<string, string>;
    };

/** Membedakan payload form batch dari form katalog biasa. */
export function isBatchSubmissionBody(value: unknown): boolean {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as Record<string, unknown>).batchSlug === "string",
  );
}

/**
 * Validasi dasar pengajuan form batch. Kecocokan produk dan pertanyaan tetap
 * diperiksa terhadap definisi batch di server (lihat `resolveBatchSubmission`).
 */
export function parseBatchSubmission(
  value: unknown,
): ParseBatchSubmissionResult {
  if (!value || typeof value !== "object") {
    return fail("Data pesanan tidak valid.", {
      customerName: "Data pesanan tidak valid.",
    });
  }

  const record = value as Record<string, unknown>;
  const batchSlug = readText(record.batchSlug);
  const customerName = readText(record.customerName);
  const contact = readText(record.contact);
  const shippingAddress = readText(record.shippingAddress);
  const productId = readText(record.productId);
  const variant = readText(record.variant);
  const notes = readText(record.notes);
  const proofImage = readText(record.proofImage);
  const quantity = Number(record.quantity);

  const errors: Record<string, string> = {};

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(batchSlug)) {
    errors.batchSlug = "Batch tidak dikenali.";
  }

  if (!customerName) {
    errors.customerName = "Nama wajib diisi.";
  } else if (customerName.length > LIMITS.customerName) {
    errors.customerName = `Nama maksimal ${LIMITS.customerName} karakter.`;
  }

  if (!contact) {
    errors.contact = "Kontak wajib diisi.";
  } else if (contact.length > LIMITS.contact) {
    errors.contact = `Kontak maksimal ${LIMITS.contact} karakter.`;
  }

  if (!shippingAddress) {
    errors.shippingAddress = "Alamat pengiriman wajib diisi.";
  } else if (shippingAddress.length > LIMITS.shippingAddress) {
    errors.shippingAddress = `Alamat maksimal ${LIMITS.shippingAddress} karakter.`;
  }

  if (!productId) {
    errors.productId = "Pilih produk dari daftar batch.";
  } else if (productId.length > 64) {
    errors.productId = "Produk tidak dikenali.";
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    errors.quantity = "Kuantitas harus bilangan bulat lebih dari 0.";
  } else if (quantity > 50) {
    errors.quantity = "Kuantitas maksimal 50 pcs per pengajuan.";
  }

  if (variant.length > LIMITS.variant) {
    errors.variant = `Spesifikasi maksimal ${LIMITS.variant} karakter.`;
  }

  if (notes.length > LIMITS.notes) {
    errors.notes = `Catatan maksimal ${LIMITS.notes} karakter.`;
  }

  if (proofImage) {
    if (proofImage.length > MAX_PROOF_DATA_URL_LENGTH) {
      errors.proofImage = "Ukuran bukti pembayaran terlalu besar.";
    } else if (!isValidProofImage(proofImage)) {
      errors.proofImage = "Format bukti pembayaran tidak didukung.";
    }
  }

  const rawAnswers = Array.isArray(record.answers) ? record.answers : [];
  const answers: BatchAnswerInput[] = [];

  for (const entry of rawAnswers.slice(0, 40)) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const fieldId = readText(item.fieldId);
    if (!fieldId) continue;
    answers.push({
      fieldId,
      value: typeof item.value === "string" ? item.value.trim() : "",
    });
  }

  if (Object.keys(errors).length > 0) {
    return fail("Periksa kembali data pesanan.", errors);
  }

  return {
    ok: true,
    input: {
      batchSlug,
      customerName,
      contact,
      shippingAddress,
      productId,
      variant,
      quantity,
      notes,
      proofImage,
      answers,
    },
  };
}

/** Memastikan produk & jawaban cocok dengan definisi batch yang tersimpan. */
export function resolveBatchSubmission(
  batch: OrderBatch | null,
  input: BatchSubmissionInput,
): BatchResolution {
  if (!batch) {
    return {
      ok: false,
      status: 404,
      message: "Form batch tidak ditemukan. Minta tautan terbaru ke pemilik.",
    };
  }

  if (batch.status !== "open") {
    return {
      ok: false,
      status: 409,
      message:
        "Form batch ini sudah ditutup. Hubungi pemilik untuk info batch berikutnya.",
    };
  }

  const product = batch.products.find((item) => item.id === input.productId);

  if (!product) {
    return {
      ok: false,
      status: 422,
      message: "Produk tidak tersedia di batch ini.",
      errors: { productId: "Pilih produk yang tersedia di batch ini." },
    };
  }

  const { answers, errors } = validateBatchAnswers(batch, input.answers);

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      status: 422,
      message: "Lengkapi pertanyaan batch yang wajib diisi.",
      errors,
    };
  }

  return {
    ok: true,
    payload: {
      customerName: input.customerName,
      contact: input.contact,
      shippingAddress: input.shippingAddress,
      product: product.name,
      variant: input.variant,
      quantity: input.quantity,
      // Harga selalu dari definisi batch di server.
      unitPrice: product.price,
      dp: 0,
      notes: input.notes || undefined,
      proofImage: input.proofImage || undefined,
      batch: {
        id: batch.id,
        slug: batch.slug,
        title: batch.title,
        answers,
      },
    },
  };
}
