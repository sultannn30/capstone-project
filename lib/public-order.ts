import { findCatalogProduct } from "./catalog";
import type {
  PublicOrderFormErrors,
  PublicOrderFormField,
  PublicOrderFormValues,
  PublicOrderPayload,
} from "./types";

/** Batas panjang data URL gambar bukti (~2,2 MB biner setelah base64). */
export const MAX_PROOF_DATA_URL_LENGTH = 3_000_000;

const PROOF_DATA_URL_PATTERN =
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function isValidProofImage(value: string): boolean {
  return (
    value.length <= MAX_PROOF_DATA_URL_LENGTH &&
    PROOF_DATA_URL_PATTERN.test(value)
  );
}

export const PUBLIC_FORM_INITIAL: PublicOrderFormValues = {
  customerName: "",
  contact: "",
  shippingAddress: "",
  product: "",
  variant: "",
  quantity: "1",
  proofImage: "",
  notes: "",
};

export const PUBLIC_FIELD_IDS: Record<PublicOrderFormField, string> = {
  customerName: "public-customer-name",
  contact: "public-contact",
  shippingAddress: "public-shipping-address",
  product: "public-product",
  variant: "public-variant",
  quantity: "public-quantity",
  proofImage: "public-proof",
  notes: "public-notes",
};

export function computePublicTotal(values: {
  product: string;
  quantity: string;
}): number {
  const product = findCatalogProduct(values.product);
  const quantity = Number(values.quantity);
  if (!product || !Number.isFinite(quantity) || quantity <= 0) return 0;
  return product.price * quantity;
}

export function validatePublicOrder(
  values: PublicOrderFormValues,
): PublicOrderFormErrors {
  const errors: PublicOrderFormErrors = {};

  if (values.customerName.trim().length < 2) {
    errors.customerName = "Nama minimal 2 karakter.";
  }

  if (!values.contact.trim()) {
    errors.contact = "Nomor WhatsApp atau Instagram wajib diisi.";
  }

  if (values.shippingAddress.trim().length < 8) {
    errors.shippingAddress = "Alamat pengiriman terlalu singkat.";
  }

  if (!findCatalogProduct(values.product)) {
    errors.product = "Pilih produk dari daftar.";
  }

  const quantity = Number(values.quantity);
  if (!values.quantity.trim() || !Number.isInteger(quantity) || quantity <= 0) {
    errors.quantity = "Kuantitas harus bilangan bulat lebih dari 0.";
  } else if (quantity > 50) {
    errors.quantity = "Untuk pesanan di atas 50 pcs, hubungi kami langsung.";
  }

  if (values.proofImage && !isValidProofImage(values.proofImage)) {
    errors.proofImage =
      "Bukti tidak valid. Gunakan gambar JPG, PNG, atau WebP di bawah 2 MB.";
  }

  return errors;
}

export function toPublicPayload(
  values: PublicOrderFormValues,
): PublicOrderPayload {
  const product = findCatalogProduct(values.product);

  return {
    customerName: values.customerName.trim(),
    contact: values.contact.trim(),
    shippingAddress: values.shippingAddress.trim(),
    product: product?.name ?? values.product.trim(),
    variant: values.variant.trim(),
    quantity: Number(values.quantity),
    unitPrice: product?.price ?? 0,
    dp: 0,
    notes: values.notes.trim() || undefined,
    proofImage: values.proofImage || undefined,
  };
}
