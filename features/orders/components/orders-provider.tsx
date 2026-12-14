"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  addOrder as addOrderToStore,
  advanceStatus as advanceStatusInStore,
  deleteOrder as deleteOrderInStore,
  getServerSnapshot,
  getSnapshot,
  importSubmission,
  markPaid as markPaidInStore,
  recordDp as recordDpInStore,
  STORAGE_ERROR_EVENT,
  subscribe,
  updateOrder as updateOrderInStore,
  type AdvanceResult,
  type RecordDpResult,
} from "@/features/orders/lib/orders-store";
import type {
  CreateOrderInput,
  Order,
  SubmissionListResponse,
} from "@/shared/types";

type OrdersContextValue = {
  orders: Order[];
  addOrder: (input: CreateOrderInput) => Order;
  updateOrder: (id: string, patch: Partial<Pick<Order, "customerName" | "contact" | "product" | "size" | "color" | "variant" | "quantity" | "notes" | "shippingAddress">>) => boolean;
  deleteOrder: (id: string) => boolean;
  markPaid: (id: string) => void;
  recordDp: (id: string, amount: number) => RecordDpResult;
  advanceStatus: (id: string) => AdvanceResult;
  /** Jumlah pesanan baru dari form publik pada sinkronisasi terakhir. */
  importNotice: number | null;
  dismissImportNotice: () => void;
  /** True bila penulisan localStorage gagal (kuota penuh / mode privat). */
  storageWarning: boolean;
  dismissStorageWarning: () => void;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

const SYNC_INTERVAL_MS = 20_000;

export function OrdersProvider({ children }: { children: ReactNode }) {
  const orders = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [importNotice, setImportNotice] = useState<number | null>(null);
  const [storageWarning, setStorageWarning] = useState(false);

  const dismissImportNotice = useCallback(() => {
    setImportNotice(null);
  }, []);

  const dismissStorageWarning = useCallback(() => {
    setStorageWarning(false);
  }, []);

  useEffect(() => {
    function handleStorageError(): void {
      setStorageWarning(true);
    }

    window.addEventListener(STORAGE_ERROR_EVENT, handleStorageError);
    return () => {
      window.removeEventListener(STORAGE_ERROR_EVENT, handleStorageError);
    };
  }, []);

  useEffect(() => {
    let stopped = false;
    let running = false;

    async function syncSubmissions(): Promise<void> {
      if (running) return;
      running = true;

      try {
        const response = await fetch("/api/submissions", {
          cache: "no-store",
        });
        if (!response.ok) return;

        const data = (await response.json()) as SubmissionListResponse;
        if (stopped || !data.ok || data.submissions.length === 0) return;

        let imported = 0;
        const ackIds: string[] = [];

        for (const submission of data.submissions) {
          const result = importSubmission(submission);
          if (result === "imported") imported += 1;
          // Hanya akui yang sudah masuk atau memang duplikat; yang gagal
          // dibiarkan `pending` agar dicoba lagi pada sinkronisasi berikutnya.
          if (result !== "failed") ackIds.push(submission.id);
        }

        if (ackIds.length > 0) {
          await fetch("/api/submissions/ack", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: ackIds }),
          });
        }

        if (!stopped && imported > 0) {
          setImportNotice(imported);
        }
      } catch {
        // API belum tersedia: dashboard tetap berjalan dengan data lokal.
      } finally {
        running = false;
      }
    }

    void syncSubmissions();

    const timer = window.setInterval(() => {
      void syncSubmissions();
    }, SYNC_INTERVAL_MS);

    function handleFocus(): void {
      void syncSubmissions();
    }

    window.addEventListener("focus", handleFocus);

    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const value = useMemo(
    () => ({
      orders,
      addOrder: addOrderToStore,
      updateOrder: updateOrderInStore,
      deleteOrder: deleteOrderInStore,
      markPaid: markPaidInStore,
      recordDp: recordDpInStore,
      advanceStatus: advanceStatusInStore,
      importNotice,
      dismissImportNotice,
      storageWarning,
      dismissStorageWarning,
    }),
    [orders, importNotice, storageWarning, dismissImportNotice, dismissStorageWarning],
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
