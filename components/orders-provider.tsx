"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  addOrder as addOrderToStore,
  advanceStatus as advanceStatusInStore,
  getServerSnapshot,
  getSnapshot,
  markPaid as markPaidInStore,
  subscribe,
  type AdvanceResult,
} from "@/lib/orders-store";
import type { CreateOrderInput, Order } from "@/lib/types";

type OrdersContextValue = {
  orders: Order[];
  addOrder: (input: CreateOrderInput) => Order;
  markPaid: (id: string) => void;
  advanceStatus: (id: string) => AdvanceResult;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const orders = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const value = useMemo(
    () => ({
      orders,
      addOrder: addOrderToStore,
      markPaid: markPaidInStore,
      advanceStatus: advanceStatusInStore,
    }),
    [orders],
  );

  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error("useOrders harus dipakai di dalam OrdersProvider.");
  }
  return context;
}
