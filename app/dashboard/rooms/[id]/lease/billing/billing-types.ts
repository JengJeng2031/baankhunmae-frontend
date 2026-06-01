export type BillingSlipKind =
  | "invoice"
  | "receipt"
  | "moveInReceipt"
  | "depositReceipt";

export type BillingFormState = {
  documentDate: string;
  invoiceId: string;
  receiptId: string;
  moveInReceiptId: string;
  depositReceiptId: string;
  invoiceRefId: string;
  billingMonth: number;
  billingYear: number;
  roomRateBaht: number;
  waterMeterPrev: number;
  waterMeterCurrent: number;
  electricMeterPrev: number;
  electricMeterCurrent: number;
  furnitureFeeBaht: number;
  /** ใบเสร็จแรกเข้า — ค่าเช่าล่วงหน้า (บาท) */
  advanceRentBaht: number;
  /** ใบเสร็จประกันห้อง — เงินประกัน (บาท) */
  depositBaht: number;
  note: string;
};

export type BillingLineItem = {
  description: string;
  amount: number;
};

export type BillingCustomer = {
  name: string;
  address: string;
  taxId: string;
  phone: string;
};

export type BillingPrintData = {
  kind: BillingSlipKind;
  documentId: string;
  refDocumentId: string | null;
  documentDate: string;
  roomDisplay: string;
  customer: BillingCustomer;
  lineItems: BillingLineItem[];
  totalAmount: number;
  totalWords: string;
  note: string;
};
