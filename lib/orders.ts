import type { Order, OrderStatus } from "./types";
import { ORDER_STATUSES } from "./types";

export const SESSION_LABEL = "Sesi Open PO • Desember 2026";

export function orderTotal(order: Pick<Order, "quantity" | "unitPrice">) {
  return order.quantity * order.unitPrice;
}

export function remainingBalance(order: Pick<Order, "quantity" | "unitPrice" | "dp">) {
  return Math.max(orderTotal(order) - order.dp, 0);
}

export function isFullyPaid(order: Pick<Order, "quantity" | "unitPrice" | "dp">) {
  return remainingBalance(order) === 0;
}

export function nextStatus(status: OrderStatus): OrderStatus | null {
  const index = ORDER_STATUSES.indexOf(status);
  return index >= 0 && index < ORDER_STATUSES.length - 1
    ? ORDER_STATUSES[index + 1]
    : null;
}

export function statusIndex(status: OrderStatus) {
  return ORDER_STATUSES.indexOf(status);
}

export function buildOrderCode(orders: Order[]) {
  const prefix = orders[0]?.code.split("-").slice(0, 2).join("-") ?? "PO-2026";
  const lastNumber = orders.reduce((max, order) => {
    const value = Number(order.code.split("-").at(-1));
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);

  return `${prefix}-${String(lastNumber + 1).padStart(3, "0")}`;
}
