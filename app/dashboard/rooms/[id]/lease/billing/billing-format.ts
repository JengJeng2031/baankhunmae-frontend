import {
  formatRoomAddressDisplay,
  type RoomBuildingRef,
} from "@/lib/room-display";

const THAI_DIGIT = [
  "ศูนย์",
  "หนึ่ง",
  "สอง",
  "สาม",
  "สี่",
  "ห้า",
  "หก",
  "เจ็ด",
  "แปด",
  "เก้า",
];

function readTwoDigits(n: number): string {
  if (n === 0) return "";
  if (n === 1) return "เอ็ด";
  if (n === 2) return "ยี่";
  if (n < 10) return THAI_DIGIT[n] ?? "";
  if (n < 20) return `สิบ${THAI_DIGIT[n - 10] ?? ""}`;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  let s = `${THAI_DIGIT[tens]}สิบ`;
  if (ones === 1) s += "เอ็ด";
  else if (ones > 0) s += THAI_DIGIT[ones];
  return s;
}

function readInteger(n: number): string {
  if (n === 0) return THAI_DIGIT[0] ?? "ศูนย์";
  const parts: string[] = [];
  let remain = Math.floor(n);
  const millions = Math.floor(remain / 1_000_000);
  if (millions) {
    parts.push(`${readInteger(millions)}ล้าน`);
    remain %= 1_000_000;
  }
  const hundredThousands = Math.floor(remain / 100_000);
  if (hundredThousands) {
    parts.push(`${THAI_DIGIT[hundredThousands]}แสน`);
    remain %= 100_000;
  }
  const tenThousands = Math.floor(remain / 10_000);
  if (tenThousands) {
    parts.push(`${readTwoDigits(tenThousands)}หมื่น`);
    remain %= 10_000;
  }
  const thousands = Math.floor(remain / 1_000);
  if (thousands) {
    parts.push(`${readTwoDigits(thousands)}พัน`);
    remain %= 1_000;
  }
  const hundreds = Math.floor(remain / 100);
  if (hundreds) {
    parts.push(`${readTwoDigits(hundreds)}ร้อย`);
    remain %= 100;
  }
  if (remain > 0) {
    parts.push(readTwoDigits(remain));
  }
  return parts.join("");
}

/** (สี่พันแปดสิบหกบาทถ้วน) */
export function formatBahtWords(amount: number): string {
  const fixed = Math.round(amount * 100) / 100;
  const baht = Math.floor(fixed);
  const satang = Math.round((fixed - baht) * 100);
  let words = readInteger(baht);
  words += "บาท";
  if (satang > 0) {
    words += readInteger(satang) + "สตางค์";
  } else {
    words += "ถ้วน";
  }
  return `(${words})`;
}

export function formatMoney(amount: number): string {
  return amount.toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDocDate(d: Date): string {
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatBillingMonthLabel(month: number, year: number): string {
  return `${month}/${year}`;
}

export function formatNationalIdCompact(id: string): string {
  const digits = id.replace(/\D/g, "");
  if (digits.length !== 13) return id.trim();
  return digits;
}

/** แสดงห้องบนเอกสาร — เช่น `261 (อาคาร1/ห้อง1)` */
export function formatRoomDisplay(
  roomLabel: string,
  building: RoomBuildingRef | string,
): string {
  if (typeof building === "string") {
    return formatRoomAddressDisplay(roomLabel, {
      id: "",
      code: building.trim(),
    });
  }
  return formatRoomAddressDisplay(roomLabel, building);
}
