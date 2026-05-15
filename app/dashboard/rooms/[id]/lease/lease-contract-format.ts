/** วันที่แบบสั้น พ.ศ. เช่น 1/05/69 */
export function formatThaiShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const beYear = (d.getFullYear() + 543) % 100;
  return `${day}/${String(month).padStart(2, "0")}/${String(beYear).padStart(2, "0")}`;
}

export function formatThaiLongDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** เลขบัตรประชาชน 13 หลัก — รูปแบบ X XXXX XXXXX XX X */
export function formatNationalId(id: string): string {
  const digits = id.replace(/\D/g, "");
  if (digits.length !== 13) return id.trim() || "—";
  return `${digits[0]} ${digits.slice(1, 5)} ${digits.slice(5, 10)} ${digits.slice(10, 12)} ${digits[12]}`;
}

export function formatRenterAddress(parts: {
  addressLine: string;
  subdistrict: string;
  district: string;
  province: string;
  postalCode: string;
}): string {
  const line = parts.addressLine.trim();
  const sub = parts.subdistrict.trim();
  const dist = parts.district.trim();
  const prov = parts.province.trim();
  const zip = parts.postalCode.trim();
  const tail = [
    sub ? `ต.${sub}` : "",
    dist ? `อ.${dist}` : "",
    prov ? `จ.${prov}` : "",
    zip,
  ]
    .filter(Boolean)
    .join(" ");
  return [line, tail].filter(Boolean).join(" ") || "—";
}

export function formatMeterReading(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "____";
  return String(n);
}
