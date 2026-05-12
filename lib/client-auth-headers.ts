/** Header สำหรับ fetch จากเบราว์เซอร์ไป Nest (cookie access_token ไม่ส่งข้ามโดเมนที่คนละพอร์ต) */
export function clientAuthHeaders(): HeadersInit {
  if (typeof document === "undefined") return {};
  const m = document.cookie.match(/(?:^|;\s*)access_token=([^;]*)/);
  if (!m?.[1]) return {};
  return { Authorization: `Bearer ${decodeURIComponent(m[1])}` };
}
