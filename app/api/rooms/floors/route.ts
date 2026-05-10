import { NextResponse } from "next/server";

function backendBase(): string {
  const raw =
    process.env.BACKEND_URL?.trim() ||
    "http://localhost:3001";
  return raw.replace(/\/+$/, "");
}

export async function GET() {
  const res = await fetch(`${backendBase()}/rooms/floors`, {
    cache: "no-store",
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
