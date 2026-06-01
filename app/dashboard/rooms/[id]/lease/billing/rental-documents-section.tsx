"use client";

import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@/components/font-awesome-icon";
import { swalAlert } from "@/lib/swal";
import { DocumentPreviewModal } from "../document-preview-modal";
import type { LeasePrintData } from "../lease-contract-print-document";
import { LeaseContractPrintDocument } from "../lease-contract-print-document";
import { BillingSlipDocument } from "./billing-slip-document";
import type { BillingFormState } from "./billing-types";
import { formatLinePreview } from "./build-billing-data";
import {
  buildBillingPrintData,
  buildDepositReceiptPrintData,
  buildLineItemsFromForm,
  buildMoveInReceiptPrintData,
  defaultBillingFormState,
  moveInBillingAmounts,
} from "./build-billing-data";
import { formatRoomDisplay } from "./billing-format";
import { BILLING_RATES } from "./billing-business-constants";

type DocKind =
  | "lease"
  | "invoice"
  | "receipt"
  | "moveInReceipt"
  | "depositReceipt";

const DOC_OPTIONS: {
  kind: DocKind;
  title: string;
  subtitle: string;
  icon: string;
}[] = [
  {
    kind: "lease",
    title: "สัญญาเช่า",
    subtitle: "สัญญา 4 หน้า · ข้อมูลผู้เช่าและห้อง",
    icon: "fa-file-contract",
  },
  {
    kind: "moveInReceipt",
    title: "ใบเสร็จแรกเข้า",
    subtitle: "ต้นฉบับ + สำเนา · ค่าเช่าล่วงหน้างวดแรก",
    icon: "fa-file-invoice-dollar",
  },
  {
    kind: "depositReceipt",
    title: "ใบเสร็จประกันห้อง",
    subtitle: "ต้นฉบับ + สำเนา · เงินประกัน 1 เดือน",
    icon: "fa-shield-halved",
  },
  {
    kind: "invoice",
    title: "ใบแจ้งหนี้",
    subtitle: "ต้นฉบับ + สำเนา · ค่าเช่า น้ำ ไฟ",
    icon: "fa-file-invoice",
  },
  {
    kind: "receipt",
    title: "ใบเสร็จรับเงิน",
    subtitle: "ต้นฉบับ + สำเนา · อ้างอิงใบแจ้งหนี้",
    icon: "fa-receipt",
  },
];

type RentalForBilling = {
  id: string;
  waterMeterOnMoveIn: number | null;
  electricMeterOnMoveIn: number | null;
};

type Props = {
  building: { id: string; code: string; name: string };
  roomLabel: string;
  roomPriceBaht: number;
  roomRentCycle: "daily" | "monthly";
  rental: RentalForBilling;
  leasePrintData: LeasePrintData | null;
  tenantFileLabel: string;
  onMissingLeaseData: () => void;
};

function monthOptions(): { value: number; label: string }[] {
  return Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: String(i + 1),
  }));
}

function isMonthlyBilling(kind: DocKind): boolean {
  return kind === "invoice" || kind === "receipt";
}

function isMoveInSlip(kind: DocKind): boolean {
  return kind === "moveInReceipt" || kind === "depositReceipt";
}

export function RentalDocumentsSection({
  building,
  roomLabel,
  roomPriceBaht,
  roomRentCycle,
  rental,
  leasePrintData,
  tenantFileLabel,
  onMissingLeaseData,
}: Props) {
  const [selected, setSelected] = useState<DocKind>("moveInReceipt");
  const [form, setForm] = useState<BillingFormState>(() =>
    defaultBillingFormState(rental, roomPriceBaht, roomRentCycle),
  );
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    setForm(defaultBillingFormState(rental, roomPriceBaht, roomRentCycle));
  }, [
    rental.id,
    rental.waterMeterOnMoveIn,
    rental.electricMeterOnMoveIn,
    roomPriceBaht,
    roomRentCycle,
  ]);

  const roomDisplay = formatRoomDisplay(roomLabel, building);
  const moveInAmounts = useMemo(
    () => moveInBillingAmounts(roomPriceBaht, roomRentCycle),
    [roomPriceBaht, roomRentCycle],
  );

  const linePreview = useMemo(() => {
    if (selected === "moveInReceipt") {
      return [
        {
          description: `ค่าเช่าล่วงหน้า (Advance rent) ${roomDisplay} — ใบเสร็จแรกเข้า`,
          amount: Math.max(0, form.advanceRentBaht),
        },
      ];
    }
    if (selected === "depositReceipt") {
      return [
        {
          description: `เงินประกันห้อง (Security deposit) ${roomDisplay}`,
          amount: Math.max(0, form.depositBaht),
        },
      ];
    }
    if (isMonthlyBilling(selected)) {
      return buildLineItemsFromForm(form, roomDisplay, roomPriceBaht);
    }
    return null;
  }, [selected, form, roomDisplay, roomPriceBaht]);

  const lineTotalAmount = linePreview
    ? linePreview.reduce((s, i) => s + i.amount, 0)
    : 0;

  const previewTitle = (() => {
    switch (selected) {
      case "lease":
        return "ตัวอย่างสัญญาเช่า";
      case "invoice":
        return "ตัวอย่างใบแจ้งหนี้";
      case "moveInReceipt":
        return "ตัวอย่างใบเสร็จแรกเข้า";
      case "depositReceipt":
        return "ตัวอย่างใบเสร็จประกันห้อง";
      default:
        return "ตัวอย่างใบเสร็จรับเงิน";
    }
  })();

  const previewFileName = (() => {
    switch (selected) {
      case "lease":
        return `สัญญาเช่า-${tenantFileLabel}.pdf`;
      case "invoice":
        return `ใบแจ้งหนี้-${tenantFileLabel}.pdf`;
      case "moveInReceipt":
        return `ใบเสร็จแรกเข้า-${tenantFileLabel}.pdf`;
      case "depositReceipt":
        return `ใบเสร็จประกันห้อง-${tenantFileLabel}.pdf`;
      default:
        return `ใบเสร็จ-${tenantFileLabel}.pdf`;
    }
  })();

  const billingMeta = useMemo(
    () =>
      leasePrintData
        ? {
            building,
            roomLabel,
            roomPriceBaht,
            renter: leasePrintData.renter,
          }
        : null,
    [leasePrintData, building, roomLabel, roomPriceBaht],
  );

  const previewContent = useMemo(() => {
    if (selected === "lease" && leasePrintData) {
      return <LeaseContractPrintDocument data={leasePrintData} />;
    }
    if (!billingMeta) return null;
    if (selected === "invoice" || selected === "receipt") {
      const data = buildBillingPrintData(selected, form, billingMeta);
      return <BillingSlipDocument data={data} />;
    }
    if (selected === "moveInReceipt") {
      return (
        <BillingSlipDocument
          data={buildMoveInReceiptPrintData(form, billingMeta)}
        />
      );
    }
    if (selected === "depositReceipt") {
      return (
        <BillingSlipDocument
          data={buildDepositReceiptPrintData(form, billingMeta)}
        />
      );
    }
    return null;
  }, [selected, form, leasePrintData, billingMeta]);

  function patchForm(partial: Partial<BillingFormState>) {
    setForm((prev) => ({ ...prev, ...partial }));
  }

  function openPreview() {
    if (!leasePrintData) {
      onMissingLeaseData();
      return;
    }
    if (selected === "invoice" && !form.invoiceId.trim()) {
      void swalAlert("กรุณาระบุเลขที่ใบแจ้งหนี้", "warning");
      return;
    }
    if (selected === "receipt" && !form.receiptId.trim()) {
      void swalAlert("กรุณาระบุเลขที่ใบเสร็จ", "warning");
      return;
    }
    if (selected === "moveInReceipt" && !form.moveInReceiptId.trim()) {
      void swalAlert("กรุณาระบุเลขที่ใบเสร็จแรกเข้า", "warning");
      return;
    }
    if (selected === "depositReceipt" && !form.depositReceiptId.trim()) {
      void swalAlert("กรุณาระบุเลขที่ใบเสร็จประกันห้อง", "warning");
      return;
    }
    if (selected === "moveInReceipt" && form.advanceRentBaht <= 0) {
      void swalAlert("กรุณาระบุจำนวนเงินค่าเช่าล่วงหน้า", "warning");
      return;
    }
    if (selected === "depositReceipt" && form.depositBaht <= 0) {
      void swalAlert("กรุณาระบุจำนวนเงินประกันห้อง", "warning");
      return;
    }
    setPreviewOpen(true);
  }

  const yearNow = new Date().getFullYear();
  const yearChoices = [yearNow - 1, yearNow, yearNow + 1];

  return (
    <>
      <section className="rounded-2xl border-2 border-brand/20 bg-white p-5 shadow-md dark:border-brand/30 dark:bg-neutral-950">
        <div className="text-left">
          <h3 className="text-sm font-semibold text-foreground">
            พิมพ์ / ดาวน์โหลดเอกสาร
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-foreground/55">
            เลือกประเภทเอกสารครั้งละหนึ่งรายการ จากนั้นตั้งค่า (ถ้ามี) แล้วกดดูตัวอย่าง
            — พิมพ์หรือดาวน์โหลด PDF ได้ในหน้าตัวอย่าง
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DOC_OPTIONS.map((opt) => {
            const active = selected === opt.kind;
            return (
              <button
                key={opt.kind}
                type="button"
                onClick={() => setSelected(opt.kind)}
                className={`flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition-colors ${
                  active
                    ? "border-brand bg-brand/10 ring-2 ring-brand/25 dark:bg-brand/15"
                    : "border-neutral-200 bg-neutral-50/80 hover:border-brand/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand/35"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                    active
                      ? "bg-brand text-brand-foreground"
                      : "bg-neutral-200/80 text-foreground/70 dark:bg-white/10"
                  }`}
                >
                  <FontAwesomeIcon icon={opt.icon} className="text-sm" />
                </span>
                <span className="text-sm font-bold text-foreground">
                  {opt.title}
                </span>
                <span className="text-xs leading-snug text-foreground/55">
                  {opt.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {selected === "lease" ? (
          <p className="mt-4 rounded-lg border border-dashed border-neutral-200 px-4 py-3 text-left text-xs text-foreground/55 dark:border-white/15">
            สัญญาเช่าใช้ข้อมูลผู้เช่า ห้อง มิเตอร์ และรายการอุปกรณ์จากระบบ —
            ต้องกรอกเลขบัตรประชาชนและที่อยู่ให้ครบก่อนพิมพ์
          </p>
        ) : isMoveInSlip(selected) ? (
          <div className="mt-5 space-y-4 rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 dark:border-white/10 dark:bg-white/[0.02]">
            <p className="text-left text-xs font-semibold uppercase tracking-wide text-foreground/45">
              ข้อมูล{selected === "moveInReceipt" ? "ใบเสร็จแรกเข้า" : "ใบเสร็จประกันห้อง"}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-left text-sm">
                <span className="font-medium text-foreground">วันที่เอกสาร</span>
                <input
                  type="date"
                  value={form.documentDate}
                  onChange={(e) => patchForm({ documentDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-foreground dark:border-white/15 dark:bg-neutral-900"
                />
              </label>
              <label className="block text-left text-sm">
                <span className="font-medium text-foreground">
                  {selected === "moveInReceipt"
                    ? "เลขที่ใบเสร็จแรกเข้า (RCMI)"
                    : "เลขที่ใบเสร็จประกัน (RCDP)"}
                </span>
                <input
                  type="text"
                  value={
                    selected === "moveInReceipt"
                      ? form.moveInReceiptId
                      : form.depositReceiptId
                  }
                  onChange={(e) =>
                    patchForm(
                      selected === "moveInReceipt"
                        ? { moveInReceiptId: e.target.value }
                        : { depositReceiptId: e.target.value },
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm dark:border-white/15 dark:bg-neutral-900"
                />
              </label>
              <label className="block text-left text-sm sm:col-span-2">
                <span className="font-medium text-foreground">
                  {selected === "moveInReceipt"
                    ? "ค่าเช่าล่วงหน้า (บาท)"
                    : "เงินประกันห้อง (บาท)"}
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={
                    selected === "moveInReceipt"
                      ? form.advanceRentBaht
                      : form.depositBaht
                  }
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    const amount = Number.isFinite(n) ? Math.max(0, n) : 0;
                    patchForm(
                      selected === "moveInReceipt"
                        ? { advanceRentBaht: amount }
                        : { depositBaht: amount },
                    );
                  }}
                  className="mt-1 w-full max-w-xs rounded-lg border border-neutral-200 bg-white px-3 py-2 tabular-nums dark:border-white/15 dark:bg-neutral-900"
                />
                <span className="mt-1 block text-xs text-foreground/50">
                  ค่าเริ่มต้นจากห้อง:{" "}
                  {formatLinePreview(
                    selected === "moveInReceipt"
                      ? moveInAmounts.advanceRentBaht
                      : moveInAmounts.depositBaht,
                  )}{" "}
                  บาท
                  <button
                    type="button"
                    onClick={() =>
                      patchForm(
                        selected === "moveInReceipt"
                          ? {
                              advanceRentBaht: moveInAmounts.advanceRentBaht,
                            }
                          : { depositBaht: moveInAmounts.depositBaht },
                      )
                    }
                    className="ml-2 font-medium text-brand underline-offset-2 hover:underline"
                  >
                    ใช้ค่านี้
                  </button>
                </span>
              </label>
            </div>
            <label className="block text-left text-sm">
              <span className="font-medium text-foreground">หมายเหตุ</span>
              <textarea
                rows={2}
                value={form.note}
                onChange={(e) => patchForm({ note: e.target.value })}
                placeholder="ถ้ามี"
                className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-neutral-900"
              />
            </label>
            {moveInAmounts.depositNote ? (
              <p className="rounded-lg bg-brand-muted/40 px-3 py-2 text-xs leading-relaxed text-foreground/65 dark:bg-brand/15">
                {moveInAmounts.depositNote}
              </p>
            ) : null}
            {linePreview && linePreview.length > 0 ? (
              <LinePreviewSummary
                linePreview={linePreview}
                lineTotal={lineTotalAmount}
              />
            ) : null}
          </div>
        ) : (
          <div className="mt-5 space-y-4 rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 dark:border-white/10 dark:bg-white/[0.02]">
            <p className="text-left text-xs font-semibold uppercase tracking-wide text-foreground/45">
              ข้อมูลใบแจ้งหนี้ / ใบเสร็จ
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block text-left text-sm">
                <span className="font-medium text-foreground">วันที่เอกสาร</span>
                <input
                  type="date"
                  value={form.documentDate}
                  onChange={(e) => patchForm({ documentDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-foreground dark:border-white/15 dark:bg-neutral-900"
                />
              </label>
              <label className="block text-left text-sm">
                <span className="font-medium text-foreground">
                  เดือนที่เรียกเก็บ
                </span>
                <div className="mt-1 flex gap-2">
                  <select
                    value={form.billingMonth}
                    onChange={(e) =>
                      patchForm({ billingMonth: Number(e.target.value) })
                    }
                    className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2 py-2 dark:border-white/15 dark:bg-neutral-900"
                  >
                    {monthOptions().map((m) => (
                      <option key={m.value} value={m.value}>
                        เดือน {m.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={form.billingYear}
                    onChange={(e) =>
                      patchForm({ billingYear: Number(e.target.value) })
                    }
                    className="w-24 rounded-lg border border-neutral-200 bg-white px-2 py-2 dark:border-white/15 dark:bg-neutral-900"
                  >
                    {yearChoices.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
              <label className="block text-left text-sm">
                <span className="font-medium text-foreground">
                  ค่าเช่าห้อง (บาท)
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.roomRateBaht}
                  onChange={(e) =>
                    patchForm({ roomRateBaht: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 tabular-nums dark:border-white/15 dark:bg-neutral-900"
                />
              </label>
              {selected === "invoice" ? (
                <label className="block text-left text-sm sm:col-span-2 lg:col-span-1">
                  <span className="font-medium text-foreground">
                    เลขที่ใบแจ้งหนี้ (INV)
                  </span>
                  <input
                    type="text"
                    value={form.invoiceId}
                    onChange={(e) => patchForm({ invoiceId: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm dark:border-white/15 dark:bg-neutral-900"
                  />
                </label>
              ) : (
                <>
                  <label className="block text-left text-sm">
                    <span className="font-medium text-foreground">
                      เลขที่ใบเสร็จ (RC)
                    </span>
                    <input
                      type="text"
                      value={form.receiptId}
                      onChange={(e) => patchForm({ receiptId: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm dark:border-white/15 dark:bg-neutral-900"
                    />
                  </label>
                  <label className="block text-left text-sm">
                    <span className="font-medium text-foreground">
                      อ้างอิงใบแจ้งหนี้ (Ref)
                    </span>
                    <input
                      type="text"
                      value={form.invoiceRefId}
                      onChange={(e) =>
                        patchForm({ invoiceRefId: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm dark:border-white/15 dark:bg-neutral-900"
                    />
                  </label>
                </>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <fieldset className="rounded-lg border border-neutral-200/80 p-3 dark:border-white/10">
                <legend className="px-1 text-xs font-semibold text-foreground/70">
                  มิเตอร์น้ำ (ยูนิตละ {BILLING_RATES.waterPerUnit} บาท)
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <label className="text-left text-xs">
                    ครั้งก่อน
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.waterMeterPrev}
                      onChange={(e) =>
                        patchForm({
                          waterMeterPrev: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-0.5 w-full rounded border border-neutral-200 px-2 py-1.5 tabular-nums dark:border-white/15 dark:bg-neutral-900"
                    />
                  </label>
                  <label className="text-left text-xs">
                    ครั้งนี้
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.waterMeterCurrent}
                      onChange={(e) =>
                        patchForm({
                          waterMeterCurrent: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-0.5 w-full rounded border border-neutral-200 px-2 py-1.5 tabular-nums dark:border-white/15 dark:bg-neutral-900"
                    />
                  </label>
                </div>
              </fieldset>
              <fieldset className="rounded-lg border border-neutral-200/80 p-3 dark:border-white/10">
                <legend className="px-1 text-xs font-semibold text-foreground/70">
                  มิเตอร์ไฟ (ยูนิตละ {BILLING_RATES.electricPerUnit} บาท)
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <label className="text-left text-xs">
                    ครั้งก่อน
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.electricMeterPrev}
                      onChange={(e) =>
                        patchForm({
                          electricMeterPrev: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-0.5 w-full rounded border border-neutral-200 px-2 py-1.5 tabular-nums dark:border-white/15 dark:bg-neutral-900"
                    />
                  </label>
                  <label className="text-left text-xs">
                    ครั้งนี้
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.electricMeterCurrent}
                      onChange={(e) =>
                        patchForm({
                          electricMeterCurrent: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-0.5 w-full rounded border border-neutral-200 px-2 py-1.5 tabular-nums dark:border-white/15 dark:bg-neutral-900"
                    />
                  </label>
                </div>
              </fieldset>
            </div>

            <label className="block text-left text-sm">
              <span className="font-medium text-foreground">
                ค่าเช่าเฟอร์นิเจอร์ (บาท)
              </span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.furnitureFeeBaht}
                onChange={(e) =>
                  patchForm({ furnitureFeeBaht: Number(e.target.value) || 0 })
                }
                className="mt-1 max-w-xs rounded-lg border border-neutral-200 bg-white px-3 py-2 tabular-nums dark:border-white/15 dark:bg-neutral-900"
              />
            </label>
            <label className="block text-left text-sm">
              <span className="font-medium text-foreground">หมายเหตุ</span>
              <textarea
                rows={2}
                value={form.note}
                onChange={(e) => patchForm({ note: e.target.value })}
                placeholder="ถ้ามี"
                className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-neutral-900"
              />
            </label>

            {linePreview && linePreview.length > 0 ? (
              <LinePreviewSummary
                linePreview={linePreview}
                lineTotal={lineTotalAmount}
              />
            ) : null}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openPreview}
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand-hover"
          >
            <FontAwesomeIcon icon="fa-eye" className="text-xs" />
            ดูตัวอย่าง · พิมพ์ / ดาวน์โหลด
          </button>
          {selected !== "lease" ? (
            <button
              type="button"
              onClick={() =>
                setForm(
                  defaultBillingFormState(rental, roomPriceBaht, roomRentCycle),
                )
              }
              className="text-sm font-medium text-foreground/55 underline-offset-2 hover:text-brand hover:underline"
            >
              รีเซ็ตค่าเริ่มต้น
            </button>
          ) : null}
        </div>
      </section>

      {previewOpen && previewContent ? (
        <DocumentPreviewModal
          open={previewOpen}
          title={previewTitle}
          fileName={previewFileName}
          onClose={() => setPreviewOpen(false)}
        >
          {previewContent}
        </DocumentPreviewModal>
      ) : null}
    </>
  );
}

function LinePreviewSummary({
  linePreview,
  lineTotal,
}: {
  linePreview: { description: string; amount: number }[];
  lineTotal: number;
}) {
  return (
    <div className="rounded-lg border border-brand/20 bg-white p-3 text-left text-sm dark:bg-neutral-900">
      <p className="text-xs font-semibold text-foreground/50">
        สรุปรายการ (ตัวอย่าง)
      </p>
      <ul className="mt-2 space-y-1 text-foreground/80">
        {linePreview.map((row, i) => (
          <li
            key={i}
            className="flex justify-between gap-3 border-b border-neutral-100 py-1 last:border-0 dark:border-white/5"
          >
            <span className="min-w-0 flex-1 text-xs leading-snug">
              {row.description}
            </span>
            <span className="shrink-0 tabular-nums font-medium">
              {formatLinePreview(row.amount)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-right text-base font-bold tabular-nums text-brand">
        รวม {formatLinePreview(lineTotal)} บาท
      </p>
    </div>
  );
}
