import { NextResponse, type NextRequest } from "next/server";
import { isValidSession, SESSION_COOKIE } from "@/features/auth/lib/session";
import { getBatchBySlug } from "@/features/batches/server/batches";
import { createSubmission, listPendingSubmissions } from "@/features/public-form/server/submissions";
import {
  isBatchSubmissionBody,
  parseBatchSubmission,
  parsePublicPayload,
  resolveBatchSubmission,
} from "@/features/public-form/lib/submission-validation";
import type { PublicOrderPayload } from "@/shared/types";

/** Dipakai form publik: terbuka tanpa sesi, tetapi harga divalidasi di server. */
export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 4_000_000) {
    return NextResponse.json(
      { ok: false, message: "Data pesanan terlalu besar." },
      { status: 413 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Format permintaan tidak valid." },
      { status: 400 },
    );
  }

  try {
    let payload: PublicOrderPayload;

    if (isBatchSubmissionBody(body)) {
      const parsed = parseBatchSubmission(body);

      if (!parsed.ok) {
        return NextResponse.json(
          { ok: false, message: parsed.message, errors: parsed.errors },
          { status: 422 },
        );
      }

      const batch = await getBatchBySlug(parsed.input.batchSlug);
      const resolved = resolveBatchSubmission(batch, parsed.input);

      if (!resolved.ok) {
        return NextResponse.json(
          {
            ok: false,
            message: resolved.message,
            errors: resolved.errors,
          },
          { status: resolved.status },
        );
      }

      payload = resolved.payload;
    } else {
      const parsed = await parsePublicPayload(body);

      if (!parsed.ok) {
        return NextResponse.json(
          { ok: false, message: parsed.message, errors: parsed.errors },
          { status: 422 },
        );
      }

      payload = parsed.payload;
    }

    const submission = await createSubmission(payload);

    return NextResponse.json(
      { ok: true, id: submission.id, reference: submission.reference },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Pengajuan belum bisa disimpan di server. Coba lagi atau hubungi kami lewat chat.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

/** Dipakai dashboard untuk menarik pengajuan yang belum diimpor. */
export async function GET(request: NextRequest) {
  if (!isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.json(
      { ok: false, message: "Sesi tidak valid." },
      { status: 401 },
    );
  }

  try {
    const submissions = await listPendingSubmissions();

    return NextResponse.json(
      { ok: true, submissions },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Daftar pengajuan gagal dibaca." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
