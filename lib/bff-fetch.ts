import { headers } from "next/headers";

/** Same-origin `/api/...` so RSC and browser always hit Next, which proxies to Nest. */
export async function bffUrl(path: string): Promise<string> {
  const p = path.startsWith("/") ? path : `/${path}`;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}${p}`;
}
