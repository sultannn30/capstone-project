import { NextResponse, type NextRequest } from "next/server";
import { verifyPassword } from "@/features/auth/server/password";

export async function POST(request: NextRequest) {
  let body: { identifier?: string; password?: string };

  try {
    body = (await request.json()) as { identifier?: string; password?: string };
  } catch {
    return NextResponse.json({ ok: false, message: "Format permintaan tidak valid." }, { status: 400 });
  }

  const identifier = (body.identifier ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!identifier || !password) {
    return NextResponse.json({ ok: false, message: "Email/username dan password wajib diisi." }, { status: 400 });
  }

  const expectedEmail = (process.env.TEST_USER_EMAIL ?? "").trim().toLowerCase();
  const passwordHash = process.env.TEST_USER_PASSWORD_HASH ?? "";

  if (!expectedEmail || !passwordHash) {
    return NextResponse.json(
      { ok: false, message: "Akun login belum dikonfigurasi di server." },
      { status: 503 },
    );
  }

  const idMatch = identifier === expectedEmail || identifier === expectedEmail.split("@")[0];
  const passMatch = idMatch ? verifyPassword(password, passwordHash) : false;

  if (!idMatch || !passMatch) {
    return NextResponse.json({ ok: false, message: "Email/username atau password salah." }, { status: 401 });
  }

  return NextResponse.json({ ok: true, identity: expectedEmail });
}
