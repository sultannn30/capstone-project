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

export const BATCH_STATUSES = ["draft", "open", "closed"] as const;

export type BatchStatus = (typeof BATCH_STATUSES)[number];

export const BATCH_FIELD_TYPES = [
  "text",
  "textarea",
  "number",
  "select",
  "date",
] as const;

export type BatchFieldType = (typeof BATCH_FIELD_TYPES)[number];

/** Pertanyaan tambahan yang dibuat pemilik untuk satu batch tertentu. */
export type BatchField = {
  id: string;
  label: string;
  type: BatchFieldType;
  required: boolean;
  placeholder?: string;
  /** Hanya dipakai untuk tipe `select`. */
  options: string[];
};

export type BatchProduct = {
  id: string;
  name: string;
  price: number;
  description?: string;
};

/** Satu batch Open PO dengan form, produk, dan pertanyaan customnya sendiri. */
export type OrderBatch = {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** Format `YYYY-MM-DD`; string kosong berarti tanpa tenggat. */
  deadline: string;
  status: BatchStatus;
  products: BatchProduct[];
  fields: BatchField[];
  createdAt: string;
  updatedAt: string;
};

export type BatchAnswer = {
  fieldId: string;
  label: string;
  value: string;
};

/** Snapshot batch yang disimpan pada pesanan setelah pengajuan diimpor. */
export type BatchOrderInfo = {
  id: string;
  slug: string;
  title: string;
  answers: BatchAnswer[];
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
  /** Bukti pembayaran opsional dari form publik (data URL gambar). */
  proofImage?: string;
  /** Diisi bila pesanan berasal dari form batch custom. */
  batch?: BatchOrderInfo;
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
  proofImage?: string;
  batch?: BatchOrderInfo;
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

/** Nilai mentah form publik; harga satuan diambil dari katalog, bukan input. */
export type PublicOrderFormValues = {
  customerName: string;
  contact: string;
  shippingAddress: string;
  product: string;
  variant: string;
  quantity: string;
  proofImage: string;
  notes: string;
};

export type PublicOrderFormField = keyof PublicOrderFormValues;

export type PublicOrderFormErrors = Partial<
  Record<PublicOrderFormField, string>
>;

/** Payload yang dikirim pelanggan ke API form publik. */
export type PublicOrderPayload = {
  customerName: string;
  contact: string;
  shippingAddress: string;
  product: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  dp: number;
  notes?: string;
  /** Opsional, data URL hasil kompresi di browser. */
  proofImage?: string;
  /** Diisi server untuk pengajuan dari form batch custom. */
  batch?: BatchOrderInfo;
};

export type SubmissionStatus = "pending" | "imported";

/** Pengajuan dari form publik yang menunggu diimpor ke dashboard. */
export type PublicSubmission = {
  id: string;
  reference: string;
  submittedAt: string;
  status: SubmissionStatus;
  payload: PublicOrderPayload;
};

export type SubmissionCreateSuccess = {
  ok: true;
  id: string;
  reference: string;
};

export type SubmissionCreateFailure = {
  ok: false;
  message: string;
  /** Kunci mengikuti nama field inti atau ID pertanyaan batch. */
  errors?: Record<string, string>;
};

export type SubmissionCreateResponse =
  | SubmissionCreateSuccess
  | SubmissionCreateFailure;

export type SubmissionListResponse =
  | { ok: true; submissions: PublicSubmission[] }
  | { ok: false; message: string };

export type SubmissionAckResponse = {
  ok: boolean;
  updated?: number;
  message?: string;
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
