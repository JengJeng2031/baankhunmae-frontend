/** โลโก้หัวกระดาษสัญญา / ใบแจ้งหนี้ / ใบเสร็จ */
export const DOCUMENT_LOGO_PATH = "/baankhunmae.jpg";

/** URL เต็มสำหรับฝั่ง client (Safari + html-to-image) */
export function documentLogoSrc(): string {
  if (typeof window === "undefined") return DOCUMENT_LOGO_PATH;
  return new URL(DOCUMENT_LOGO_PATH, window.location.origin).href;
}
