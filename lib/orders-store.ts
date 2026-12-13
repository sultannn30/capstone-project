"use client";

import {
  buildOrderCode,
  nextStatus,
  orderTotal,
  remainingBalance,
  SESSION_LABEL,
} from "./orders";
import { SEED_ORDERS } from "./seed-orders";
import { STATUS_NOTES } from "./status";
import type { CreateOrderInput, Order, OrderStatus } from "./types";

const STORAGE_KEY = "kriyatrack.orders.v1";

export type AdvanceResult =
  | { ok: true; status: OrderStatus }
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
    // Abaikan kegagalan penyimpanan (mode privat / kuota penuh).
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

export function addOrder(input: CreateOrderInput) {
  const createdAt = new Date().toISOString();
  const created: Order = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `ord-${Date.now()}`,
    code: buildOrderCode(orders),
    session: SESSION_LABEL,
    customerName: input.customerName.trim(),
    contact: input.contact.trim(),
    product: input.product.trim(),
    variant: input.variant.trim(),
    quantity: input.quantity,
    unitPrice: input.unitPrice,
    dp: input.dp,
    shippingAddress: input.shippingAddress.trim(),
    notes: input.notes?.trim() || undefined,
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
  const updatedAt = new Date().toISOString();
  commit(
    orders.map((order) =>
      order.id === id
        ? { ...order, dp: orderTotal(order), updatedAt }
        : order,
    ),
  );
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
