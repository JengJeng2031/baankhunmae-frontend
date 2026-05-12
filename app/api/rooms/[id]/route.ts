import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function backendBase(): string {
  const raw =
    process.env.BACKEND_URL?.trim() ||
    "http://localhost:3001";
  return raw.replace(/\/+$/, "");
}

type Props = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Props) {
  const { id } = await params;
  const c = await cookies();
  const raw = c.get("access_token")?.value;
  const headers: Record<string, string> = {};
  if (raw) {
    headers.Authorization = `Bearer ${decodeURIComponent(raw)}`;
  }
  const res = await fetch(
    `${backendBase()}/rooms/${encodeURIComponent(id)}`,
    { cache: "no-store", headers },
  );
  const body = await res.text();
  return new NextResponse(body, {
    status: res.status,
    headers: {
      "content-type":
        res.headers.get("content-type") ?? "application/json; charset=utf-8",
    },
  });
}
