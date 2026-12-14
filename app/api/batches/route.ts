import { NextResponse, type NextRequest } from "next/server";
import { parseBatchInput } from "@/features/batches/lib/batch";
import { createBatch, getBatchBySlug, listBatches } from "@/features/batches/server/batches";
import { isValidSession, SESSION_COOKIE } from "@/features/auth/lib/session";

const NO_STORE = { "Cache-Control": "no-store" } as const;

/**
 * GET publik dipakai form pelanggan (hanya batch `open`).
 * Bila sesi pemilik valid, seluruh batch (termasuk draf) ikut dikembalikan.
 */
export async function GET(request: NextRequest) {
  const session = isValidSession(request.cookies.get(SESSION_COOKIE)?.value);

  try {
    const slug = request.nextUrl.searchParams.get("slug")?.trim();

    if (slug) {
      const batch = await getBatchBySlug(slug);

      if (!batch || (batch.status === "draft" && !session)) {
        return NextResponse.json(
          { ok: false, message: "Form batch tidak ditemukan." },
          { status: 404, headers: NO_STORE },
        );
      }

      return NextResponse.json({ ok: true, batch }, { headers: NO_STORE });
    }

    const batches = await listBatches();
    return NextResponse.json(
      {
        ok: true,
        batches: session
          ? batches
          : batches.filter((batch) => batch.status === "open"),
      },
      { headers: NO_STORE },
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Daftar batch gagal dibaca." },
      { status: 500, headers: NO_STORE },
    );
  }
}

/** Membuat batch baru; hanya untuk sesi pemilik. */
export async function POST(request: NextRequest) {
  if (!isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.json(
      { ok: false, message: "Sesi tidak valid." },
      { status: 401, headers: NO_STORE },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 500_000) {
    return NextResponse.json(
      { ok: false, message: "Data batch terlalu besar." },
      { status: 413, headers: NO_STORE },
    );
  }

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
    const batch = await createBatch(parsed.draft);
    return NextResponse.json(
      { ok: true, batch },
      { status: 201, headers: NO_STORE },
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Batch belum bisa disimpan. Coba lagi." },
      { status: 500, headers: NO_STORE },
    );
  }
}
