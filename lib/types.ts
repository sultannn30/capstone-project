export const ORDER_STATUSES = [
  "DP",
  "Produksi",
  "Pelunasan",
  "Siap Kirim",
  "Selesai",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/**
 * Status yang masih dianggap pesanan berjalan (belum masuk riwayat).
 * "Siap Kirim" tetap aktif sampai pemilik menandainya "Selesai".
 */
export const ACTIVE_STATUSES = [
  "DP",
  "Produksi",
  "Pelunasan",
  "Siap Kirim",
] as const satisfies readonly OrderStatus[];

export type ActiveStatus = (typeof ACTIVE_STATUSES)[number];

export const COMPLETED_STATUS: OrderStatus = "Selesai";

export type StatusHistoryEntry = {
  status: OrderStatus;
  at: string;
  note?: string;
};

export type Order = {
  id: string;
  code: string;
  session: string;
  customerName: string;
  contact: string;
  product: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  dp: number;
  shippingAddress: string;
  notes?: string;
  status: OrderStatus;
  createdAt: string;
  /**
   * Timestamp perubahan terakhir. Dipetakan ke kolom database `updated_at`
   * dan dipakai untuk alert umur pesanan serta kebutuhan backup.
   */
  updatedAt: string;
  history: StatusHistoryEntry[];
};

/** Nilai mentah form; angka masih berupa string agar ramah input pengguna. */
export type OrderFormValues = {
  customerName: string;
  contact: string;
  product: string;
  variant: string;
  quantity: string;
  unitPrice: string;
  dp: string;
  shippingAddress: string;
  notes: string;
};

export type OrderFormField = keyof OrderFormValues;

export type OrderFormErrors = Partial<Record<OrderFormField, string>>;

/** Payload siap kirim ke store/database; semua angka sudah bertipe number. */
export type CreateOrderInput = {
  customerName: string;
  contact: string;
  product: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  dp: number;
  shippingAddress: string;
  notes?: string;
};

export type OrderStatusFilter = "Semua" | OrderStatus;

export type OrderSortKey =
  | "newest"
  | "oldest"
  | "value-desc"
  | "value-asc";

export type DateRangeFilter = {
  /** Nilai dari input datetime-local, contoh: 2026-12-01T08:00 */
  from: string;
  to: string;
};

export type OrderFilterState = {
  status: OrderStatusFilter;
  query: string;
  dateRange: DateRangeFilter;
  sort: OrderSortKey;
};

export type ForecastResponse = {
  month: string;
  predictedRevenue: number;
  growthPct: number;
  confidencePct: number;
  generatedAt: string;
  source: string;
  basis: {
    averageOrderValue: number;
    paidOrders: number;
    sessionsAnalyzed: number;
  };
  note: string;
};
