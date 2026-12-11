export const DEMO_ACCOUNT = {
  email: "cutie@chiessewby.com",
  username: "chiessewby",
  password: "chiessewby2026",
} as const;

export const PREVIEW_SIDEBAR_ITEMS = [
  "Pesanan PO",
  "Input Pesanan",
  "Pelacakan Status",
  "Prediksi Omzet",
] as const;

export const PREVIEW_METRICS = [
  { label: "PO Aktif", value: "18" },
  { label: "Sisa Tagihan", value: "Rp 1,4jt" },
  { label: "Prediksi Omzet", value: "+12,4%", highlight: true },
] as const;

export const PREVIEW_ORDERS = [
  {
    code: "PO-001",
    name: "Blouse Linen Sage",
    spec: "Size M • Bordir inisial",
    status: "Produksi",
    statusStyle: "bg-sky-50 text-sky-700 ring-sky-200/70",
    paidPct: 50,
    paidLabel: "DP 50%",
  },
  {
    code: "PO-002",
    name: "Set 3 Jepit Pita Satin",
    spec: "Dusty pink • Mutiara",
    status: "Siap Kirim",
    statusStyle: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    paidPct: 100,
    paidLabel: "Lunas",
  },
  {
    code: "PO-003",
    name: "Tote Bag Kanvas Sulam",
    spec: "Krem tebal • Custom nama",
    status: "Pelunasan",
    statusStyle: "bg-amber-50 text-amber-700 ring-amber-200/70",
    paidPct: 50,
    paidLabel: "DP 50%",
  },
  {
    code: "PO-004",
    name: "Kemeja Cropped Butter",
    spec: "Katun • Size L",
    status: "DP",
    statusStyle: "bg-orange-50 text-orange-700 ring-orange-200/70",
    paidPct: 40,
    paidLabel: "DP 40%",
  },
] as const;
