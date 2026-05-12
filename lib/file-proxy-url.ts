/**
 * แปลง path จาก API (`/_files/...`) เป็น URL ฝั่ง Next
 * (`/api/files/...`) — ส่ง cookie ล็อกอินไปกับคำขอรูป
 */
export function fileProxySrc(apiPath: string): string {
  if (!apiPath.startsWith("/_files/")) {
    return apiPath;
  }
  const rest = apiPath.slice("/_files/".length);
  const segments = rest
    .split("/")
    .filter(Boolean)
    .map((p) => decodeURIComponent(p));
  if (!segments.length) return apiPath;
  return `/api/files/${segments.map((s) => encodeURIComponent(s)).join("/")}`;
}
