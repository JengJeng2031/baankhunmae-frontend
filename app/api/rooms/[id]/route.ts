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
  const res = await fetch(
    `${backendBase()}/rooms/${encodeURIComponent(id)}`,
    { cache: "no-store" },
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
