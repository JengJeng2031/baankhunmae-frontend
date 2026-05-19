/** หัวกระดาษใบแจ้งหนี้ / ใบเสร็จ — ตามแบบฟอร์มบ้านคุณแม่ */
export const BILLING_BUSINESS = {
  name: "บ้านคุณแม่",
  addressLine:
    "261 หมู่4 บ้านโคกเพชร ต.โคกม้า อ.ประโคนชัย จ.บุรีรัมย์ 31140",
  taxId: "5100900092840",
  phone: "0624924900",
  email: "bankhunmae.apt@gmail.com",
  staffName: "คณางค์ณิช ทิศากรนันทพันธ์",
} as const;

export const BILLING_RATES = {
  waterPerUnit: 5,
  electricPerUnit: 7,
} as const;

/** ค่าเริ่มต้นตามแบบฟอร์ม */
export const BILLING_DEFAULT_FURNITURE_BAHT = 500;

export const BILLING_PAYMENT_NOTE =
  "กรุณาชำระเงินไม่เกินวันที่ 5\nของทุกเดือนนะคะ";
