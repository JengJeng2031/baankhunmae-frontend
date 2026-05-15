"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { LeasePrintData } from "./lease-contract-print-document";
import { LeaseContractPreviewModal } from "./lease-contract-preview-modal";
import { DashboardBackLink } from "@/components/dashboard-back-link";
import { FontAwesomeIcon } from "@/components/font-awesome-icon";
import { ImagePreviewGrid } from "@/components/image-preview-grid";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";
import { fileProxySrc } from "@/lib/file-proxy-url";
import { swalAlert, swalToast } from "@/lib/swal";
import type { RenterCardRental } from "../room-renter-cards";

type LeaseRental = RenterCardRental & {
  leaseTermMonths: number;
  leaseExpectedEndAt: string | null;
  waterMeterOnMoveIn: number | null;
  electricMeterOnMoveIn: number | null;
  leaseDocuments: {
    invoice: string | null;
    moveInReceipt: string | null;
    depositReceipt: string | null;
    paymentReceipt: string | null;
  };
};

type DocField =
  | "invoice"
  | "moveInReceipt"
  | "depositReceipt"
  | "paymentReceipt";

const DOC_CARDS: {
  field: DocField;
  title: string;
  description: string;
}[] = [
  {
    field: "invoice",
    title: "ใบแจ้งหนี้",
    description: "ใบแจ้งหนี้ค่าเช่า / ค่าบริการที่เกี่ยวข้องกับการเข้าอยู่",
  },
  {
    field: "moveInReceipt",
    title: "ใบเสร็จแรกเข้า",
    description: "หลักฐานการชำระเงินตอนเข้าอยู่ครั้งแรก",
  },
  {
    field: "depositReceipt",
    title: "ใบเสร็จประกันห้อง",
    description:
      "หลักฐานการรับเงินประกันห้อง — ควรสอดคล้องกับยอดที่คำนวณด้านบน (เท่ากับค่าเช่า 1 เดือน)",
  },
  {
    field: "paymentReceipt",
    title: "ใบเสร็จรับเงิน",
    description: "ใบเสร็จรับเงินอื่นที่เกี่ยวข้อง",
  },
];

function isProbablyImageUrl(url: string): boolean {
  const pathOnly = url.split("?")[0] ?? url;
  return /\.(png|jpe?g|gif|webp)$/i.test(pathOnly);
}

/** เงินประกันห้อง = ค่าเช่า 1 เดือน (ห้องรายวัน: 30 วัน × ราคา/วัน) */
function depositOneMonthBaht(
  priceBaht: number,
  rentCycle: "daily" | "monthly",
): { amount: number; note: string | null } {
  if (rentCycle === "monthly") {
    return { amount: priceBaht, note: null };
  }
  return {
    amount: priceBaht * 30,
    note: "ห้องรายวัน: คิด 1 เดือน = 30 วัน × ราคาต่อวัน (ใช้ประกอบการอ้างอิง)",
  };
}

function formatRentReference(
  priceBaht: number,
  rentCycle: "daily" | "monthly",
): string {
  const n = priceBaht.toLocaleString("th-TH");
  return rentCycle === "monthly" ? `${n} บาท/เดือน` : `${n} บาท/วัน`;
}

/** ค่าว่าง = ช่องนั้นไม่ส่งไปอัปเดต; NaN = รูปแบบผิด */
function parseMeterInput(raw: string): number | undefined {
  const s = raw.trim().replace(",", ".");
  if (s === "") return undefined;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) {
    return NaN;
  }
  return n;
}

function meterInitialFromApi(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "";
  return String(n);
}

function LeaseDocDisclosure({
  roomId,
  rentalId,
  title,
  description,
  fieldName,
  path,
}: {
  roomId: string;
  rentalId: string;
  title: string;
  description: string;
  fieldName: DocField;
  path: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const proxied = path ? fileProxySrc(path) : null;
  const hasFile = Boolean(path);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem(fieldName);
    const file =
      input instanceof HTMLInputElement ? input.files?.[0] : undefined;
    if (!file?.size) {
      void swalAlert("กรุณาเลือกไฟล์ก่อน", "warning");
      return;
    }
    setBusy(true);
    try {
      const up = new FormData();
      up.append(fieldName, file);
      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}/lease-documents`,
        {
          method: "POST",
          headers: { ...clientAuthHeaders() },
          body: up,
        },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg =
          typeof body?.message === "string"
            ? body.message
            : `อัปโหลดไม่สำเร็จ (${res.status})`;
        void swalAlert(msg, "error");
        return;
      }
      form.reset();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-brand/25 bg-gradient-to-br from-white via-white to-brand-muted/20 shadow-md ring-1 ring-black/5 dark:border-brand/35 dark:from-neutral-950 dark:via-neutral-950 dark:to-brand/10 dark:ring-white/10">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev: boolean) => !prev)}
        className="flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-brand/[0.06] dark:hover:bg-white/[0.04]"
      >
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand dark:bg-brand/25">
          <FontAwesomeIcon
            icon="fa-chevron-down"
            className={`text-xs transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-base font-bold text-foreground">{title}</span>
            {hasFile ? (
              <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-semibold text-brand dark:bg-brand/25">
                มีหลักฐานแล้ว
              </span>
            ) : (
              <span className="rounded-full bg-neutral-200/80 px-2 py-0.5 text-[11px] font-medium text-foreground/55 dark:bg-white/10">
                ยังไม่มีไฟล์
              </span>
            )}
          </span>
          <span className="mt-1 block text-sm text-brand/90 dark:text-brand">
            {open ? "พับรายละเอียด" : "ดูรายละเอียด · แนบหลักฐาน"}
          </span>
        </span>
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-4 border-t border-neutral-200/90 px-4 pb-5 pt-4 dark:border-white/10">
            <p className="text-sm leading-relaxed text-foreground/65">
              {description}
            </p>
            <div>
              {proxied && isProbablyImageUrl(proxied) ? (
                <ImagePreviewGrid
                  items={[{ id: fieldName, src: proxied, alt: title }]}
                />
              ) : proxied ? (
                <a
                  href={proxied}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex text-sm font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:text-brand-hover"
                >
                  เปิดไฟล์ที่แนบแล้ว
                </a>
              ) : (
                <p className="text-xs text-foreground/50">
                  ยังไม่มีไฟล์ — เลือกไฟล์ด้านล่างเพื่ออัปโหลด
                </p>
              )}
            </div>
            <form
              onSubmit={onSubmit}
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <input
                type="file"
                name={fieldName}
                className="min-w-0 flex-1 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand/15 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-brand"
                accept="image/*,.pdf,application/pdf"
              />
              <button
                type="submit"
                disabled={busy}
                className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
              >
                {busy ? "กำลังอัปโหลด…" : "อัปโหลด / แทนที่ไฟล์"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function buildLeasePrintData(
  rental: LeaseRental,
  buildingName: string,
  roomLabel: string,
  inventoryNames: string[],
): LeasePrintData | null {
  const r = rental.renter;
  if (
    !r.nationalId ||
    !r.addressLine ||
    !r.subdistrict ||
    !r.district ||
    !r.province ||
    !r.postalCode
  ) {
    return null;
  }
  return {
    buildingName,
    roomLabel,
    leaseTermMonths: rental.leaseTermMonths ?? 12,
    startedAt: rental.startedAt,
    leaseExpectedEndAt: rental.leaseExpectedEndAt,
    waterMeterOnMoveIn: rental.waterMeterOnMoveIn,
    electricMeterOnMoveIn: rental.electricMeterOnMoveIn,
    inventoryNames,
    renter: {
      title: r.title,
      firstName: r.firstName,
      lastName: r.lastName,
      phone: r.phone,
      nationalId: r.nationalId,
      addressLine: r.addressLine,
      subdistrict: r.subdistrict,
      district: r.district,
      province: r.province,
      postalCode: r.postalCode,
    },
  };
}

function LeasePreviewButton({
  printData,
  tenantFileLabel,
  onMissingData,
}: {
  printData: LeasePrintData | null;
  tenantFileLabel: string;
  onMissingData: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (!printData) {
            onMissingData();
            return;
          }
          setOpen(true);
        }}
        className="inline-flex items-center gap-2 rounded-lg border border-brand/40 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand hover:bg-brand/20 dark:border-brand/50 dark:bg-brand/15"
      >
        <FontAwesomeIcon icon="fa-file-pdf" className="text-xs" />
        ดูตัวอย่างสัญญา / พิมพ์
      </button>
      {open && printData ? (
        <LeaseContractPreviewModal
          open={open}
          printData={printData}
          fileName={`สัญญาเช่า-${tenantFileLabel}.pdf`}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function MeterCard({ roomId, rental }: { roomId: string; rental: LeaseRental }) {
  const router = useRouter();
  const [water, setWater] = useState(
    meterInitialFromApi(rental.waterMeterOnMoveIn),
  );
  const [electric, setElectric] = useState(
    meterInitialFromApi(rental.electricMeterOnMoveIn),
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setWater(meterInitialFromApi(rental.waterMeterOnMoveIn));
    setElectric(meterInitialFromApi(rental.electricMeterOnMoveIn));
  }, [rental.waterMeterOnMoveIn, rental.electricMeterOnMoveIn, rental.id]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body: {
      waterMeterOnMoveIn?: number;
      electricMeterOnMoveIn?: number;
    } = {};
    const wVal = parseMeterInput(water);
    const eVal = parseMeterInput(electric);
    if (Number.isNaN(wVal) || Number.isNaN(eVal)) {
      void swalAlert(
        "เลขมิเตอร์ต้องเป็นตัวเลขไม่ติดลบ (รองรับทศนิยม ใช้จุดหรือคอมมาเป็นจุดทศนิยม)",
        "error",
      );
      return;
    }
    if (wVal !== undefined) {
      body.waterMeterOnMoveIn = wVal;
    }
    if (eVal !== undefined) {
      body.electricMeterOnMoveIn = eVal;
    }
    if (Object.keys(body).length === 0) {
      void swalAlert(
        "กรอกเลขมิเตอร์น้ำหรือไฟอย่างน้อยหนึ่งช่อง",
        "warning",
      );
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rental.id)}/lease-meters`,
        {
          method: "PATCH",
          headers: {
            ...clientAuthHeaders(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
      );
      if (!res.ok) {
        const b = await res.json().catch(() => null);
        const msg =
          typeof b?.message === "string"
            ? b.message
            : `บันทึกไม่สำเร็จ (${res.status})`;
        void swalAlert(msg, "error");
        return;
      }
      await router.refresh();
      swalToast("บันทึกเลขมิเตอร์แล้ว", "success");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-md dark:border-white/10 dark:bg-neutral-950">
      <h3 className="text-sm font-semibold text-foreground">
        มิเตอร์น้ำ–ไฟ ณ วันเข้าอยู่ (ผู้เข้าพักปัจจุบัน)
      </h3>
      <p className="mt-1 text-xs text-foreground/55">
        บันทึกเลขมิเตอร์ตอนเริ่มสัญญาเพื่อใช้คิดค่าน้ำค่าไฟในรอบถัดไป — กรอกทศนิยมได้
      </p>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-left text-sm">
          <span className="font-medium text-foreground">มิเตอร์น้ำ</span>
          <input
            type="number"
            min={0}
            step="any"
            value={water}
            onChange={(e) => setWater(e.target.value)}
            placeholder="เช่น 12345.67"
            className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-foreground outline-none focus:border-brand dark:border-white/15 dark:bg-neutral-900"
          />
        </label>
        <label className="block text-left text-sm">
          <span className="font-medium text-foreground">มิเตอร์ไฟฟ้า</span>
          <input
            type="number"
            min={0}
            step="any"
            value={electric}
            onChange={(e) => setElectric(e.target.value)}
            placeholder="เช่น 89012.345"
            className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-foreground outline-none focus:border-brand dark:border-white/15 dark:bg-neutral-900"
          />
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {busy ? "กำลังบันทึก…" : "บันทึกเลขมิเตอร์"}
          </button>
        </div>
      </form>
    </section>
  );
}

export function LeaseContractClient({
  roomId,
  buildingName,
  roomLabel,
  roomPriceBaht,
  roomRentCycle,
  inventoryNames,
  rentals,
}: {
  roomId: string;
  buildingName: string;
  roomLabel: string;
  roomPriceBaht: number;
  roomRentCycle: "daily" | "monthly";
  inventoryNames: string[];
  rentals: LeaseRental[];
}) {
  const depositCalc = depositOneMonthBaht(roomPriceBaht, roomRentCycle);
  if (!rentals.length) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center dark:border-white/20 dark:bg-white/[0.03]">
        <p className="text-sm text-foreground/70">
          ยังไม่มีผู้เข้าพักในห้องนี้ — เพิ่มผู้เข้าพักจากเมนู{" "}
          <strong className="font-semibold text-foreground">ภาพรวมห้อง</strong>{" "}
          ก่อน จึงจะบันทึกมิเตอร์และหลักฐานเอกสารในหน้านี้ได้
        </p>
        <div className="mt-6 flex justify-center">
          <DashboardBackLink
            href={`/dashboard/rooms/${encodeURIComponent(roomId)}`}
            label="ไปภาพรวมห้อง"
            destinationHint="เพิ่มผู้เข้าพัก · แก้ไขห้อง"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-10">
      {rentals.map((rental, idx) => {
        const name = `${rental.renter.title}${rental.renter.firstName} ${rental.renter.lastName}`;
        const started = new Date(rental.startedAt).toLocaleDateString("th-TH", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        const termMonths = rental.leaseTermMonths ?? 12;
        const leaseEndLabel = rental.leaseExpectedEndAt
          ? new Date(rental.leaseExpectedEndAt).toLocaleDateString("th-TH", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : "—";
        const printData = buildLeasePrintData(
          rental,
          buildingName,
          roomLabel,
          inventoryNames,
        );

        return (
          <article
            key={rental.id}
            className="space-y-6 rounded-2xl border border-neutral-200 bg-gradient-to-b from-white to-neutral-50/80 p-5 shadow-lg dark:border-white/10 dark:from-neutral-950 dark:to-neutral-950/80"
          >
            <header className="border-b border-neutral-200 pb-4 text-left dark:border-white/10">
              <p className="text-xs font-medium text-foreground/50">
                ผู้เข้าพักคนที่ {idx + 1} · เข้าพัก {started}
              </p>
              <h2 className="mt-1 text-lg font-bold text-foreground">{name}</h2>
              <p className="mt-1 text-sm text-foreground/60">
                {rental.renter.phone}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Link
                  href={`/dashboard/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rental.id)}`}
                  className="inline-flex text-sm font-semibold text-brand hover:text-brand-hover"
                >
                  ดูข้อมูลผู้เข้าพักแบบเต็ม →
                </Link>
                <LeasePreviewButton
                  printData={printData}
                  tenantFileLabel={`${rental.renter.firstName}-${rental.renter.lastName}`}
                  onMissingData={() =>
                    void swalAlert(
                      "กรุณากรอกข้อมูลผู้เช่าให้ครบ (เลขบัตรประชาชนและที่อยู่ตามทะเบียนบ้าน) จากหน้าแก้ไขผู้เข้าพักก่อนพิมพ์สัญญา",
                      "warning",
                    )
                  }
                />
              </div>
            </header>

            <section className="rounded-2xl border-2 border-brand/25 bg-white p-5 shadow-md dark:border-brand/35 dark:bg-neutral-950">
              <h3 className="text-sm font-semibold text-foreground">
                สรุปสัญญาและค่าใช้จ่าย
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-foreground/50">
                ตัวเลขคำนวณจากราคาห้องที่ตั้งในระบบ ณ ขณะนี้ —{" "}
                <Link
                  href={`/dashboard/rooms/${encodeURIComponent(roomId)}/edit`}
                  className="font-semibold text-brand underline decoration-brand/35 underline-offset-2 hover:text-brand-hover"
                >
                  แก้ไขข้อมูลห้อง
                </Link>
              </p>
              <dl className="mt-4 space-y-3 text-left text-sm">
                <div className="flex justify-between gap-4 border-b border-neutral-100 pb-3 dark:border-white/10">
                  <dt className="text-foreground/55">เริ่มสัญญา</dt>
                  <dd className="text-right font-medium text-foreground">
                    {started}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-neutral-100 pb-3 dark:border-white/10">
                  <dt className="text-foreground/55">สถานะ</dt>
                  <dd className="text-right font-medium text-brand">
                    กำลังเข้าพัก
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-neutral-100 pb-3 dark:border-white/10">
                  <dt className="text-foreground/55">ระยะสัญญาเช่า</dt>
                  <dd className="text-right font-medium tabular-nums text-foreground">
                    {termMonths} เดือน
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-neutral-100 pb-3 dark:border-white/10">
                  <dt className="max-w-[55%] text-foreground/55">
                    สิ้นสุดสัญญา (โดยประมาณ)
                    <span className="mt-0.5 block text-[11px] font-normal text-foreground/45">
                      คำนวณจากวันเริ่ม + ระยะสัญญา
                    </span>
                  </dt>
                  <dd className="text-right font-medium text-foreground">
                    {leaseEndLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-neutral-100 pb-3 dark:border-white/10">
                  <dt className="text-foreground/55">
                    ค่าเช่าอ้างอิง (จากตั้งค่าห้อง)
                  </dt>
                  <dd className="text-right font-semibold tabular-nums text-foreground">
                    {formatRentReference(roomPriceBaht, roomRentCycle)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-1">
                  <dt className="max-w-[58%] text-foreground/55">
                    เงินประกันห้อง
                    <span className="mt-0.5 block text-[11px] font-normal text-foreground/45">
                      เท่ากับค่าเช่า 1 เดือน
                    </span>
                  </dt>
                  <dd className="text-right">
                    <span className="block text-lg font-bold tabular-nums text-brand">
                      {depositCalc.amount.toLocaleString("th-TH")} บาท
                    </span>
                  </dd>
                </div>
              </dl>
              {depositCalc.note ? (
                <p className="mt-3 rounded-lg bg-brand-muted/40 px-3 py-2 text-xs leading-relaxed text-foreground/65 dark:bg-brand/15">
                  {depositCalc.note}
                </p>
              ) : null}
            </section>

            <MeterCard roomId={roomId} rental={rental} />

            <div>
              <h3 className="mb-1 text-left text-sm font-semibold text-foreground">
                หลักฐานเอกสาร
              </h3>
              <p className="mb-4 text-left text-xs text-foreground/50">
                เรียงตามลำดับ — กดแต่ละหัวข้อเพื่อขยายแล้วแนบไฟล์ (รูปหรือ PDF)
              </p>
              <div className="flex flex-col gap-4">
                {DOC_CARDS.map((c) => (
                  <LeaseDocDisclosure
                    key={c.field}
                    roomId={roomId}
                    rentalId={rental.id}
                    title={c.title}
                    description={c.description}
                    fieldName={c.field}
                    path={rental.leaseDocuments[c.field]}
                  />
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
