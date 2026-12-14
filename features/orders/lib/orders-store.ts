"use client";

import {
  buildOrderCode,
  nextStatus,
  orderTotal,
  remainingBalance,
  SESSION_LABEL,
} from "@/features/orders/lib/orders";
import { SEED_ORDERS } from "@/features/orders/lib/seed-orders";
import { STATUS_NOTES } from "@/features/orders/lib/status";
import type {
  CreateOrderInput,
  Order,
  OrderStatus,
  PublicSubmission,
} from "@/shared/types";

const STORAGE_KEY = "kriyatrack.orders.v1";

/** Dipancarkan saat penulisan localStorage gagal (mis. kuota penuh). */
export const STORAGE_ERROR_EVENT = "kriyatrack:storage-error";

export type AdvanceResult =
  | { ok: true; status: OrderStatus }
  | { ok: false; message: string };

export type RecordDpResult =
  | { ok: true; dp: number }
  | { ok: false; message: string };

type StoredOrder = Omit<Order, "updatedAt"> & { updatedAt?: string };

let orders: Order[] = SEED_ORDERS;
let loaded = false;
const listeners = new Set<() => void>();

function isOrder(value: unknown): value is StoredOrder {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<StoredOrder>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.code === "string" &&
    typeof candidate.customerName === "string" &&
    typeof candidate.status === "string" &&
    typeof candidate.createdAt === "string" &&
    Array.isArray(candidate.history)
  );
}

/** Data lama tanpa `updatedAt` tetap terbaca dan dimigrasikan otomatis. */
function normalizeOrder(order: StoredOrder): Order {
  return {
    ...order,
    updatedAt:
      order.updatedAt ??
      order.history.at(-1)?.at ??
      order.createdAt,
  };
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;

    const valid = parsed.filter(isOrder).map(normalizeOrder);
    if (valid.length > 0) {
      orders = valid;
    }
  } catch {
    // Data demo tetap memakai seed bila penyimpanan lokal tidak valid.
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Mode privat / kuota penuh: beri tahu dashboard lewat event.
    window.dispatchEvent(new CustomEvent(STORAGE_ERROR_EVENT));
  }
}

function commit(next: Order[]) {
  orders = next;
  persist();
  for (const listener of listeners) {
    listener();
  }
}

export function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot() {
  load();
  return orders;
}

export function getServerSnapshot() {
  return SEED_ORDERS;
}

type AddOrderOptions = {
  /** ID deterministik dipakai saat mengimpor pengajuan form publik. */
  id?: string;
  /** Waktu asli pengajuan agar umur pesanan dan alert tetap akurat. */
  createdAt?: string;
};

export function addOrder(input: CreateOrderInput, options?: AddOrderOptions) {
  const createdAt = options?.createdAt ?? new Date().toISOString();
  const created: Order = {
    id:
      options?.id ??
      (typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `ord-${Date.now()}`),
    code: buildOrderCode(orders),
    session: SESSION_LABEL,
    customerName: input.customerName.trim(),
    contact: input.contact.trim(),
    product: input.product.trim(),
    size: (input.size ?? "").trim(),
    color: (input.color ?? "").trim(),
    variant: input.variant.trim(),
    quantity: input.quantity,
    unitPrice: input.unitPrice,
    dp: input.dp,
    shippingAddress: input.shippingAddress.trim(),
    notes: input.notes?.trim() || undefined,
    batch: input.batch,
    status: "DP",
    createdAt,
    updatedAt: createdAt,
    history: [
      {
        status: "DP",
        at: createdAt,
        note: STATUS_NOTES.DP,
      },
    ],
  };

  commit([created, ...orders]);
  return created;
}

export function markPaid(id: string) {
  const order = orders.find((item) => item.id === id);
  if (!order) return;

  const updatedAt = new Date().toISOString();
  commit(
    orders.map((item) =>
      item.id === id
        ? {
            ...item,
            dp: orderTotal(item),
            updatedAt,
            history: [
              ...item.history,
              {
                status: item.status,
                at: updatedAt,
                note: `Pelunasan ${new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  maximumFractionDigits: 0,
                }).format(remainingBalance(item))} dicatat. Sisa pembayaran Rp 0.`,
              },
            ],
          }
        : item,
    ),
  );
}

/**
 * Mencatat nominal DP/terbayar setelah pemilik memverifikasi bukti transfer.
 * Nilai selalu dijepit ke rentang 0..total agar tidak pernah melebihi harga.
 */
export function deleteOrder(id: string): boolean {
  load();
  const exists = orders.some((item) => item.id === id);
  if (!exists) return false;
  commit(orders.filter((item) => item.id !== id));
  return true;
}

export function updateOrder(
  id: string,
  patch: Partial<Pick<Order, "customerName" | "contact" | "product" | "size" | "color" | "variant" | "quantity" | "notes" | "shippingAddress">>,
): boolean {
  load();
  const order = orders.find((item) => item.id === id);
  if (!order) return false;
  const updatedAt = new Date().toISOString();
  commit(
    orders.map((item) =>
      item.id === id
        ? {
            ...item,
            ...patch,
            customerName: (patch.customerName ?? item.customerName).trim(),
            contact: (patch.contact ?? item.contact).trim(),
            product: (patch.product ?? item.product).trim(),
            size: (patch.size ?? item.size ?? "").trim(),
            color: (patch.color ?? item.color ?? "").trim(),
            variant: (patch.variant ?? item.variant).trim(),
            notes: (patch.notes ?? item.notes ?? "").trim() || undefined,
            shippingAddress: (patch.shippingAddress ?? item.shippingAddress).trim(),
            quantity: patch.quantity ?? item.quantity,
            updatedAt,
            history: [
              ...item.history,
              { status: item.status, at: updatedAt, note: "Detail pesanan diperbarui manual." },
            ],
          }
        : item,
    ),
  );
  return true;
}

export function recordDp(id: string, amount: number): RecordDpResult {
  const order = orders.find((item) => item.id === id);
  if (!order) {
    return { ok: false, message: "Pesanan tidak ditemukan." };
  }

  const total = orderTotal(order);
  if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount < 0) {
    return {
      ok: false,
      message: "Nominal DP harus bilangan bulat dan tidak boleh negatif.",
    };
  }
  if (amount > total) {
    return {
      ok: false,
      message: "Nominal DP tidak boleh melebihi total harga pesanan.",
    };
  }

  const updatedAt = new Date().toISOString();
  const formatted = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

  commit(
    orders.map((item) =>
      item.id === id
        ? {
            ...item,
            dp: amount,
            updatedAt,
            history: [
              ...item.history,
              {
                status: item.status,
                at: updatedAt,
                note:
                  amount === 0
                    ? "Nominal DP dikosongkan kembali (belum ada pembayaran diverifikasi)."
                    : `Pembayaran ${formatted} dicatat${item.proofImage ? " setelah verifikasi bukti transfer" : ""}.`,
              },
            ],
          }
        : item,
    ),
  );

  return { ok: true, dp: amount };
}

export function advanceStatus(id: string): AdvanceResult {
  const order = orders.find((item) => item.id === id);
  if (!order) {
    return { ok: false, message: "Pesanan tidak ditemukan." };
  }

  const next = nextStatus(order.status);
  if (!next) {
    return {
      ok: false,
      message: "Pesanan sudah berada pada status terakhir.",
    };
  }

  if (next === "Siap Kirim" && remainingBalance(order) > 0) {
    return {
      ok: false,
      message:
        "Status Siap Kirim terkunci. Catat pelunasan terlebih dahulu sampai sisa pembayaran Rp 0.",
    };
  }

  const at = new Date().toISOString();
  commit(
    orders.map((item) =>
      item.id === id
        ? {
            ...item,
            status: next,
            updatedAt: at,
            history: [
              ...item.history,
              { status: next, at, note: STATUS_NOTES[next] },
            ],
          }
        : item,
    ),
  );

  return { ok: true, status: next };
}

/**
 * Mengubah pengajuan form publik menjadi pesanan di dashboard.
 * Memakai ID pengajuan sebagai ID pesanan agar beberapa tab tidak membuat
 * duplikat saat menarik data yang sama dari API.
 */
export type ImportSubmissionResult = "imported" | "duplicate" | "failed";

export function importSubmission(
  submission: PublicSubmission,
): ImportSubmissionResult {
  load();

  if (orders.some((order) => order.id === submission.id)) {
    return "duplicate";
  }

  try {
    addOrder(submission.payload, {
      id: submission.id,
      createdAt: submission.submittedAt,
    });
    return "imported";
  } catch {
    // Jangan tandai terimpor bila penulisan gagal, supaya bisa dicoba lagi.
    return "failed";
  }
}
