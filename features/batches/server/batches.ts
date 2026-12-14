import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { slugify, type BatchDraft } from "@/features/batches/lib/batch";
import { normalizeVariantOptions } from "@/features/orders/lib/order-items";
import type { OrderBatch } from "@/shared/types";

/**
 * Penyimpanan batch/form custom untuk tahap dev.
 * Ditulis ke `.data/batches.json` agar definisi form tetap ada saat restart.
 * Sama seperti penyimpanan pengajuan: hanya untuk filesystem lokal.
 */
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "batches.json");

type StoreShape = { batches: OrderBatch[] };

let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function isBatch(value: unknown): value is OrderBatch {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<OrderBatch>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.slug === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.status === "string" &&
    Array.isArray(candidate.products) &&
    Array.isArray(candidate.fields) &&
    typeof candidate.createdAt === "string"
  );
}

/**
 * Batch lama bisa tersimpan sebelum `options`/`required` ada. Normalisasi agar
 * dashboard dan form publik tidak gagal saat membaca data tersebut.
 */
function normalizeBatch(batch: OrderBatch): OrderBatch {
  const legacySizeField = batch.fields.find((field) =>
    /^(ukuran|size)$/i.test(field.label.trim()),
  );
  const legacyColorField = batch.fields.find((field) =>
    /warna/i.test(field.label),
  );
  const legacySizes = normalizeVariantOptions(legacySizeField?.options);
  const legacyColors = normalizeVariantOptions(
    legacyColorField && legacyColorField.options.length > 0
      ? legacyColorField.options
      : legacyColorField?.placeholder?.split("/"),
  );
  const migratedFieldIds = new Set(
    [legacySizeField?.id, legacyColorField?.id].filter(
      (id): id is string => typeof id === "string",
    ),
  );

  return {
    ...batch,
    description: typeof batch.description === "string" ? batch.description : "",
    deadline: typeof batch.deadline === "string" ? batch.deadline : "",
    products: batch.products.map((product) => ({
      ...product,
      description:
        typeof product.description === "string" ? product.description : undefined,
      sizes: normalizeVariantOptions(product.sizes).length
        ? normalizeVariantOptions(product.sizes)
        : legacySizes,
      colors: normalizeVariantOptions(product.colors).length
        ? normalizeVariantOptions(product.colors)
        : legacyColors,
    })),
    fields: batch.fields
      .filter((field) => !migratedFieldIds.has(field.id))
      .map((field) => ({
        ...field,
        required: field.required === true,
        placeholder:
          typeof field.placeholder === "string" ? field.placeholder : undefined,
        options: Array.isArray(field.options) ? field.options : [],
      })),
  };
}

/** Batch contoh supaya menu form custom langsung bisa dicoba. */
function seedBatch(): OrderBatch {
  const now = new Date().toISOString();

  return {
    id: "batch_contoh_desember",
    slug: "open-po-desember-2026",
    title: "Open PO Desember 2026",
    description:
      "Batch contoh untuk mencoba form custom. Ubah produk, pertanyaan, dan tenggat lewat menu Form & Batch.",
    deadline: "2026-12-31",
    status: "open",
    products: [
      {
        id: "product-blouse-linen",
        name: "Blouse Linen Sage",
        price: 385_000,
        description: "Linen premium dengan potongan longgar.",
        sizes: ["S", "M", "L", "XL"],
        colors: ["Sage", "Butter", "Ivory"],
      },
      {
        id: "product-kemeja-butter",
        name: "Kemeja Cropped Butter",
        price: 245_000,
        description: "Katun lembut untuk gaya kasual maupun kerja.",
        sizes: ["S", "M", "L", "XL"],
        colors: ["Butter", "Sage", "White"],
      },
      {
        id: "product-tote-sulam",
        name: "Tote Bag Kanvas Sulam",
        price: 285_000,
        description: "Kanvas tebal dengan sulaman nama atau motif.",
        sizes: ["All Size"],
        colors: ["Natural", "Hitam"],
      },
    ],
    fields: [
      {
        id: "field-bordir",
        label: "Nama bordir (opsional)",
        type: "text",
        required: false,
        placeholder: "Maksimal 12 huruf",
        options: [],
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

async function readStore(): Promise<StoreShape> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { batches: [] };

    const list = (parsed as { batches?: unknown }).batches;
    if (!Array.isArray(list)) return { batches: [] };

    return { batches: list.filter(isBatch).map(normalizeBatch) };
  } catch {
    const seeded: StoreShape = { batches: [seedBatch()] };
    try {
      await writeStore(seeded);
    } catch {
      // Filesystem read-only: tetap tampilkan batch contoh di memori.
    }
    return seeded;
  }
}

async function writeStore(store: StoreShape): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
}

function uniqueSlug(
  batches: OrderBatch[],
  desired: string,
  ignoreId?: string,
): string {
  const base = slugify(desired);
  let candidate = base;
  let counter = 2;

  while (
    batches.some(
      (batch) => batch.slug === candidate && batch.id !== ignoreId,
    )
  ) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return candidate;
}

export function listBatches(): Promise<OrderBatch[]> {
  return withLock(async () => {
    const store = await readStore();
    return [...store.batches].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  });
}

export function getBatchBySlug(slug: string): Promise<OrderBatch | null> {
  return withLock(async () => {
    const store = await readStore();
    return store.batches.find((batch) => batch.slug === slug) ?? null;
  });
}

export function getBatchById(id: string): Promise<OrderBatch | null> {
  return withLock(async () => {
    const store = await readStore();
    return store.batches.find((batch) => batch.id === id) ?? null;
  });
}

export function createBatch(draft: BatchDraft): Promise<OrderBatch> {
  return withLock(async () => {
    const store = await readStore();
    const now = new Date().toISOString();

    const batch: OrderBatch = {
      ...draft,
      id: `batch_${randomUUID()}`,
      slug: uniqueSlug(store.batches, draft.slug || draft.title),
      createdAt: now,
      updatedAt: now,
    };

    store.batches.unshift(batch);
    await writeStore(store);
    return batch;
  });
}

export function updateBatch(
  id: string,
  draft: BatchDraft,
): Promise<OrderBatch | null> {
  return withLock(async () => {
    const store = await readStore();
    const index = store.batches.findIndex((batch) => batch.id === id);
    if (index === -1) return null;

    const existing = store.batches[index];
    const batch: OrderBatch = {
      ...existing,
      ...draft,
      id: existing.id,
      slug: uniqueSlug(store.batches, draft.slug || existing.slug, id),
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    store.batches[index] = batch;
    await writeStore(store);
    return batch;
  });
}

export function deleteBatch(id: string): Promise<boolean> {
  return withLock(async () => {
    const store = await readStore();
    const next = store.batches.filter((batch) => batch.id !== id);
    if (next.length === store.batches.length) return false;

    store.batches = next;
    await writeStore(store);
    return true;
  });
}
