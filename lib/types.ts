export const ORDER_STATUSES = [
  "DP",
  "Produksi",
  "Pelunasan",
  "Siap Kirim",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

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
  history: StatusHistoryEntry[];
};

export type CreateOrderInput = Pick<
  Order,
  | "customerName"
  | "contact"
  | "product"
  | "variant"
  | "quantity"
  | "unitPrice"
  | "dp"
  | "shippingAddress"
  | "notes"
>;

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
