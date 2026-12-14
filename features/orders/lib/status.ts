import type { OrderStatus } from "@/shared/types";

export const STATUS_STYLES: Record<OrderStatus, string> = {
  DP: "bg-[#F4F0E8] text-[#263A50] ring-[#D6B978]/50",
  Produksi: "bg-sky-50 text-sky-700 ring-sky-200",
  Pelunasan: "bg-amber-50 text-amber-700 ring-amber-200",
  "Siap Kirim": "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Selesai: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

export const STATUS_DOTS: Record<OrderStatus, string> = {
  DP: "bg-[#D6B978]",
  Produksi: "bg-sky-500",
  Pelunasan: "bg-amber-500",
  "Siap Kirim": "bg-emerald-500",
  Selesai: "bg-zinc-500",
};

export const STATUS_NOTES: Record<OrderStatus, string> = {
  DP: "DP diterima, pesanan masuk daftar tunggu.",
  Produksi: "Pesanan mulai dikerjakan.",
  Pelunasan: "Pesanan selesai produksi, menunggu pelunasan.",
  "Siap Kirim": "Pembayaran lunas, pesanan siap dikirim.",
  Selesai: "Pesanan sudah diterima pelanggan dan diarsipkan ke riwayat.",
};

export function formatStatusLabel(status: OrderStatus) {
  return status === "DP" ? "DP" : status;
}
