import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerBackendUrl } from "@/lib/server-backend";

type Props = { params: Promise<{ path: string[] }> };

export async function GET(_req: Request, { params }: Props) {
  const { path: segments } = await params;
  const c = await cookies();
  const raw = c.get("access_token")?.value;
  if (!raw) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const token = decodeURIComponent(raw);
  const rel = segments.map((s) => decodeURIComponent(s)).join("/");
  const base = getServerBackendUrl();
  const url = `${base}/__internal/files/stream?rel=${encodeURIComponent(rel)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    return new NextResponse(res.statusText, { status: res.status });
  }
  const contentType =
    res.headers.get("content-type") ?? "application/octet-stream";
  const out = new NextResponse(res.body, {
    status: 200,
    headers: { "content-type": contentType },
  });
  return out;
}
