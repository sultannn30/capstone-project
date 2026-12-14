import { NextResponse, type NextRequest } from "next/server";
import { parseBatchInput } from "@/features/batches/lib/batch";
import {
  deleteBatch,
  getBatchById,
  getBatchBySlug,
  updateBatch,
} from "@/features/batches/server/batches";
import { isValidSession, SESSION_COOKIE } from "@/features/auth/lib/session";

const NO_STORE = { "Cache-Control": "no-store" } as const;

type BatchContext = { params: Promise<{ id: string }> };

async function findBatch(idOrSlug: string) {
  return (
    (await getBatchById(idOrSlug)) ?? (await getBatchBySlug(idOrSlug))
  );
}

/** Detail batch (publik untuk batch terbuka/tertutup, draf perlu sesi). */
export async function GET(request: NextRequest, context: BatchContext) {
  const session = isValidSession(request.cookies.get(SESSION_COOKIE)?.value);
  const { id } = await context.params;

  try {
    const batch = await findBatch(id);

    if (!batch || (batch.status === "draft" && !session)) {
      return NextResponse.json(
        { ok: false, message: "Batch tidak ditemukan." },
        { status: 404, headers: NO_STORE },
      );
    }

    return NextResponse.json({ ok: true, batch }, { headers: NO_STORE });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Batch gagal dibaca." },
      { status: 500, headers: NO_STORE },
    );
  }
}

/** Mengubah seluruh pengaturan batch. */
export async function PATCH(request: NextRequest, context: BatchContext) {
  if (!isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.json(
      { ok: false, message: "Sesi tidak valid." },
      { status: 401, headers: NO_STORE },
    );
  }

  const { id } = await context.params;
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Format permintaan tidak valid." },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = parseBatchInput(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { ok: false, message: parsed.message, errors: parsed.errors },
      { status: 422, headers: NO_STORE },
    );
  }

  try {
    const batch = await updateBatch(id, parsed.draft);

    if (!batch) {
      return NextResponse.json(
        { ok: false, message: "Batch tidak ditemukan." },
        { status: 404, headers: NO_STORE },
      );
    }

    return NextResponse.json({ ok: true, batch }, { headers: NO_STORE });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Perubahan batch belum bisa disimpan." },
      { status: 500, headers: NO_STORE },
    );
  }
}

/** Menghapus batch beserta tautan form publiknya. */
export async function DELETE(request: NextRequest, context: BatchContext) {
  if (!isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.json(
      { ok: false, message: "Sesi tidak valid." },
      { status: 401, headers: NO_STORE },
    );
  }

  const { id } = await context.params;

  try {
    const removed = await deleteBatch(id);

    if (!removed) {
      return NextResponse.json(
        { ok: false, message: "Batch tidak ditemukan." },
        { status: 404, headers: NO_STORE },
      );
    }

    return NextResponse.json(
      { ok: true, removed },
      { headers: NO_STORE },
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Batch gagal dihapus." },
      { status: 500, headers: NO_STORE },
    );
  }
}
