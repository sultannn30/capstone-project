import { NextRequest, NextResponse } from "next/server";

const BASE_URL = process.env.KRIYATRACK_API_BASE_URL || process.env.BACKEND_URL;
const API_KEY = process.env.KRIYATRACK_API_KEY || process.env.BACKEND_API_KEY;

async function handler(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (!BASE_URL || !API_KEY) {
    return NextResponse.json(
      { status: "error", message: "Konfigurasi backend belum lengkap (cek env)." },
      { status: 500 },
    );
  }

  const { path } = await params;
  const joined = path.join("/");

  // Biar gampang: /api/backend/orders -> /api/v1/orders
  // dan /api/backend/api/v1/orders tetap jalan apa adanya.
  const normalized = joined.startsWith("api/") ? joined : `api/v1/${joined}`;
  const target = `${BASE_URL.replace(/\/$/, "")}/${normalized}${req.nextUrl.search}`;

  const headers: Record<string, string> = {
    "X-API-Key": API_KEY,
    Accept: "application/json",
  };

  const contentType = req.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;

  const init: RequestInit = {
    method: req.method,
    headers,
    cache: "no-store",
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.text();
  }

  try {
    const res = await fetch(target, init);
    const text = await res.text();
    const responseContentType = res.headers.get("content-type") ?? "application/json";

    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": responseContentType },
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "Gagal menghubungi backend KriyaTrack." },
      { status: 502 },
    );
  }
}

export { handler as GET, handler as POST, handler as PATCH, handler as PUT, handler as DELETE };
