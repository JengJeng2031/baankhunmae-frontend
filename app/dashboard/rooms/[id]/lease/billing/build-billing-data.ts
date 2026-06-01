import type { RoomBuildingRef } from "@/lib/room-display";
import type { LeasePrintData } from "../lease-contract-print-document";
import {
  BILLING_DEFAULT_FURNITURE_BAHT,
  BILLING_RATES,
} from "./billing-business-constants";
import {
  formatBahtWords,
  formatBillingMonthLabel,
  formatDocDate,
  formatMoney,
  formatNationalIdCompact,
  formatRoomDisplay,
} from "./billing-format";
import type { BillingFormState, BillingPrintData } from "./billing-types";

function lineTotal(items: { amount: number }[]): number {
  return Math.round(items.reduce((s, i) => s + i.amount, 0) * 100) / 100;
}

/** รายการชำระ 4 แถวคงที่ — ตรงแบบฟอร์มใบแจ้งหนี้/ใบเสร็จ */
export function buildLineItemsFromForm(
  form: BillingFormState,
  roomDisplay: string,
  roomRateBaht: number,
): { description: string; amount: number }[] {
  const period = formatBillingMonthLabel(form.billingMonth, form.billingYear);
  const rent = form.roomRateBaht > 0 ? form.roomRateBaht : roomRateBaht;
  const waterUnits = Math.max(0, form.waterMeterCurrent - form.waterMeterPrev);
  const electricUnits = Math.max(
    0,
    form.electricMeterCurrent - form.electricMeterPrev,
  );

  return [
    {
      description: `ค่าเช่าห้อง (Room rate) ${roomDisplay} เดือน ${period}`,
      amount: rent,
    },
    {
      description: `ค่าน้ำ (Water rate) เดือน ${period} (${form.waterMeterCurrent} - ${form.waterMeterPrev} = ${waterUnits} ยูนิต)`,
      amount: waterUnits * BILLING_RATES.waterPerUnit,
    },
    {
      description: `ค่าไฟฟ้า (Electrical rate) เดือน ${period} (${form.electricMeterCurrent} - ${form.electricMeterPrev} = ${electricUnits} ยูนิต)`,
      amount: electricUnits * BILLING_RATES.electricPerUnit,
    },
    {
      description: "ค่าเช่าเฟอร์นิเจอร์ (Furniture rate)",
      amount: form.furnitureFeeBaht,
    },
  ];
}

/** เงินประกัน + ค่าเช่าล่วงหน้า (งวดแรก) — สอดคล้องสรุปในหน้าสัญญา */
export function moveInBillingAmounts(
  roomPriceBaht: number,
  rentCycle: "daily" | "monthly",
): {
  depositBaht: number;
  advanceRentBaht: number;
  depositNote: string | null;
} {
  if (rentCycle === "monthly") {
    return {
      depositBaht: roomPriceBaht,
      advanceRentBaht: roomPriceBaht,
      depositNote: null,
    };
  }
  const oneMonth = roomPriceBaht * 30;
  return {
    depositBaht: oneMonth,
    advanceRentBaht: oneMonth,
    depositNote: "ห้องรายวัน: คิด 1 เดือน = 30 วัน × ราคาต่อวัน",
  };
}

function buildReceiptLikePrintData(
  kind: "receipt" | "moveInReceipt" | "depositReceipt",
  form: BillingFormState,
  meta: {
    building: RoomBuildingRef;
    roomLabel: string;
    lineItems: { description: string; amount: number }[];
    documentId: string;
    renter: LeasePrintData["renter"];
  },
): BillingPrintData {
  const totalAmount = lineTotal(meta.lineItems);
  const docDate = form.documentDate
    ? new Date(form.documentDate)
    : new Date();

  return {
    kind,
    documentId: meta.documentId,
    refDocumentId: null,
    documentDate: formatDocDate(docDate),
    roomDisplay: formatRoomDisplay(meta.roomLabel, meta.building),
    customer: {
      name: `${meta.renter.title}${meta.renter.firstName} ${meta.renter.lastName}`,
      address: [
        meta.renter.addressLine,
        meta.renter.subdistrict && `ต.${meta.renter.subdistrict}`,
        meta.renter.district && `อ.${meta.renter.district}`,
        meta.renter.province && `จ.${meta.renter.province}`,
        meta.renter.postalCode,
      ]
        .filter(Boolean)
        .join(" "),
      taxId: formatNationalIdCompact(meta.renter.nationalId),
      phone: meta.renter.phone.trim(),
    },
    lineItems: meta.lineItems,
    totalAmount,
    totalWords: formatBahtWords(totalAmount),
    note: form.note.trim(),
  };
}

export function buildMoveInReceiptPrintData(
  form: BillingFormState,
  meta: {
    building: RoomBuildingRef;
    roomLabel: string;
    roomPriceBaht: number;
    roomRentCycle: "daily" | "monthly";
    renter: LeasePrintData["renter"];
  },
): BillingPrintData {
  const roomDisplay = formatRoomDisplay(meta.roomLabel, meta.building);
  const { advanceRentBaht } = moveInBillingAmounts(
    meta.roomPriceBaht,
    meta.roomRentCycle,
  );
  return buildReceiptLikePrintData("moveInReceipt", form, {
    building: meta.building,
    roomLabel: meta.roomLabel,
    documentId: form.moveInReceiptId.trim(),
    renter: meta.renter,
    lineItems: [
      {
        description: `ค่าเช่าล่วงหน้า (Advance rent) ${roomDisplay} — ใบเสร็จแรกเข้า`,
        amount: advanceRentBaht,
      },
    ],
  });
}

export function buildDepositReceiptPrintData(
  form: BillingFormState,
  meta: {
    building: RoomBuildingRef;
    roomLabel: string;
    roomPriceBaht: number;
    roomRentCycle: "daily" | "monthly";
    renter: LeasePrintData["renter"];
  },
): BillingPrintData {
  const roomDisplay = formatRoomDisplay(meta.roomLabel, meta.building);
  const { depositBaht } = moveInBillingAmounts(
    meta.roomPriceBaht,
    meta.roomRentCycle,
  );
  return buildReceiptLikePrintData("depositReceipt", form, {
    building: meta.building,
    roomLabel: meta.roomLabel,
    documentId: form.depositReceiptId.trim(),
    renter: meta.renter,
    lineItems: [
      {
        description: `เงินประกันห้อง (Security deposit) ${roomDisplay}`,
        amount: depositBaht,
      },
    ],
  });
}

export function buildBillingPrintData(
  kind: "invoice" | "receipt",
  form: BillingFormState,
  meta: {
    building: RoomBuildingRef;
    roomLabel: string;
    roomPriceBaht: number;
    renter: LeasePrintData["renter"];
  },
): BillingPrintData {
  const roomDisplay = formatRoomDisplay(meta.roomLabel, meta.building);
  const lineItems = buildLineItemsFromForm(form, roomDisplay, meta.roomPriceBaht);
  const totalAmount = lineTotal(lineItems);
  const docDate = form.documentDate
    ? new Date(form.documentDate)
    : new Date();

  return {
    kind,
    documentId: kind === "invoice" ? form.invoiceId.trim() : form.receiptId.trim(),
    refDocumentId:
      kind === "receipt" ? form.invoiceRefId.trim() || null : null,
    documentDate: formatDocDate(docDate),
    roomDisplay,
    customer: {
      name: `${meta.renter.title}${meta.renter.firstName} ${meta.renter.lastName}`,
      address: [
        meta.renter.addressLine,
        meta.renter.subdistrict &&
          `ต.${meta.renter.subdistrict}`,
        meta.renter.district && `อ.${meta.renter.district}`,
        meta.renter.province && `จ.${meta.renter.province}`,
        meta.renter.postalCode,
      ]
        .filter(Boolean)
        .join(" "),
      taxId: formatNationalIdCompact(meta.renter.nationalId),
      phone: meta.renter.phone.trim(),
    },
    lineItems,
    totalAmount,
    totalWords: formatBahtWords(totalAmount),
    note: form.note.trim(),
  };
}

export function defaultBillingFormState(
  rental: {
    waterMeterOnMoveIn: number | null;
    electricMeterOnMoveIn: number | null;
  },
  roomPriceBaht: number,
): BillingFormState {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const tail = String(now.getTime() % 10000).padStart(4, "0");
  return {
    documentDate: now.toISOString().slice(0, 10),
    invoiceId: `INV${y}${m}${tail}`,
    receiptId: `RC${y}${m}${tail}`,
    moveInReceiptId: `RCMI${y}${m}${tail}`,
    depositReceiptId: `RCDP${y}${m}${tail}`,
    invoiceRefId: `INV${y}${m}${tail}`,
    billingMonth: now.getMonth() + 1,
    billingYear: y,
    roomRateBaht: roomPriceBaht,
    waterMeterPrev: rental.waterMeterOnMoveIn ?? 0,
    waterMeterCurrent: rental.waterMeterOnMoveIn ?? 0,
    electricMeterPrev: rental.electricMeterOnMoveIn ?? 0,
    electricMeterCurrent: rental.electricMeterOnMoveIn ?? 0,
    furnitureFeeBaht: BILLING_DEFAULT_FURNITURE_BAHT,
    note: "",
  };
}

export function formatLinePreview(amount: number): string {
  return formatMoney(amount);
}
