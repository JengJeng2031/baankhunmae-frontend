import { cookies } from "next/headers";
import { getServerBackendUrl } from "@/lib/server-backend";

/** เรียก Nest จาก Server Component / Route Handler พร้อมส่ง JWT จาก cookie */
export async function backendFetch(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const c = await cookies();
  const raw = c.get("access_token")?.value;
  const headers = new Headers(init?.headers);
  if (raw) {
    headers.set("Authorization", `Bearer ${decodeURIComponent(raw)}`);
  }
  const base = getServerBackendUrl();
  const url = path.startsWith("http")
    ? path
    : `${base}${path.startsWith("/") ? "" : "/"}${path}`;
  return fetch(url, { ...init, headers, cache: "no-store" });
}
