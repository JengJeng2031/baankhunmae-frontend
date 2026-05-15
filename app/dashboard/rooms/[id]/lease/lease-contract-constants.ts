/** ข้อมูลผู้ให้เช่าและที่อยู่ทรัพย์สิน — ตามแบบฟอร์มสัญญาของหอ */
export const LEASE_LANDLORD = {
  name: "น.ส. คณางค์ณิช ทิศากรนันทพันธ์",
  nationalId: "5100900092840",
  phone: "062-492-4900",
} as const;

export const LEASE_PROPERTY_ADDRESS =
  "หมู่4 บ้านโคกเพชร ต.โคกม้า อ.ประโคนชัย จ.บุรีรัมย์ 31140";

/** ชื่อสถานที่ในบรรทัด "ทำที่_______…________" */
export const LEASE_PLACE_NAME = "บ้านคุณแม่";

/** สีหัวข้อข้อ 1–15 ตามแบบฟอร์ม */
export const LEASE_CLAUSE_TITLE_COLOR = "#0b5394";

/** รายการทรัพย์สินมาตรฐานในข้อ 15 — จับคู่จากชื่อในระบบครุภัณฑ์ */
export const LEASE_INVENTORY_CHECKLIST: {
  label: string;
  keywords: string[];
}[] = [
  { label: "เตียง", keywords: ["เตียง"] },
  { label: "ที่นอน", keywords: ["ที่นอน", " mattress"] },
  {
    label: "ตู้เสื้อผ้า + โต๊ะเครื่องแป้ง",
    keywords: ["ตู้เสื้อผ้า", "โต๊ะเครื่องแป้ง", "เครื่องแป้ง"],
  },
  { label: "แอร์", keywords: ["แอร์", "เครื่องปรับอากาศ", " air"] },
  { label: "พัดลม", keywords: ["พัดลม"] },
  { label: "เครื่องทำน้ำอุ่น", keywords: ["น้ำอุ่น", "เครื่องทำน้ำ"] },
  {
    label: "ผ้าม่าน + ผ้ารองกันเปื้อน",
    keywords: ["ผ้าม่าน", "ผ้ารอง", "รองกันเปื้อน"],
  },
];

export function inventoryItemChecked(
  inventoryNames: string[],
  keywords: string[],
): boolean {
  const normalized = inventoryNames.map((n) => n.toLowerCase());
  return keywords.some((kw) =>
    normalized.some((name) => name.includes(kw.toLowerCase())),
  );
}
