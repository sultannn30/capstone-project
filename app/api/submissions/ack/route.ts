import { NextResponse, type NextRequest } from "next/server";
import { isValidSession, SESSION_COOKIE } from "@/features/auth/lib/session";
import { acknowledgeSubmissions } from "@/features/public-form/server/submissions";

/** Menandai pengajuan sudah diimpor agar tidak ditarik ulang oleh dashboard. */
export async function POST(request: NextRequest) {
  if (!isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.json(
      { ok: false, message: "Sesi tidak valid." },
      { status: 401 },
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

  const rawIds =
    body && typeof body === "object"
      ? (body as { ids?: unknown }).ids
      : undefined;

  const ids = Array.isArray(rawIds)
    ? rawIds.filter((id): id is string => typeof id === "string")
    : [];

  if (ids.length === 0) {
    return NextResponse.json({ ok: true, updated: 0 });
  }

  try {
    const updated = await acknowledgeSubmissions(ids);
    return NextResponse.json({ ok: true, updated });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Status impor gagal disimpan." },
      { status: 500 },
    );
  }
}
