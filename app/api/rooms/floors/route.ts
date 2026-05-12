import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function backendBase(): string {
  const raw =
    process.env.BACKEND_URL?.trim() ||
    "http://localhost:3001";
  return raw.replace(/\/+$/, "");
}

export async function GET() {
  const c = await cookies();
  const raw = c.get("access_token")?.value;
  const headers: Record<string, string> = {};
  if (raw) {
    headers.Authorization = `Bearer ${decodeURIComponent(raw)}`;
  }
  const res = await fetch(`${backendBase()}/rooms/floors`, {
    cache: "no-store",
    headers,
  });
  const body = await res.text();
  return new NextResponse(body, {
    status: res.status,
    headers: {
      "content-type":
        res.headers.get("content-type") ?? "application/json; charset=utf-8",
    },
  });
}
