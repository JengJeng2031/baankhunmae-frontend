export type BillingFormState = {
  documentDate: string;
  invoiceId: string;
  receiptId: string;
  invoiceRefId: string;
  billingMonth: number;
  billingYear: number;
  roomRateBaht: number;
  waterMeterPrev: number;
  waterMeterCurrent: number;
  electricMeterPrev: number;
  electricMeterCurrent: number;
  furnitureFeeBaht: number;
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
  kind: "invoice" | "receipt";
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
