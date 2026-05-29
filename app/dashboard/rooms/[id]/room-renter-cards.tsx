"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";
import { swalAlert, swalConfirm } from "@/lib/swal";

export type RenterCardRental = {
  id: string;
  startedAt: string;
  /** ระยะสัญญา (เดือน) — 6 / 12 / 24 */
  leaseTermMonths?: number;
  /** ISO — วันสิ้นสุดสัญญาโดยประมาณจากระบบ */
  leaseExpectedEndAt?: string | null;
  renter: {
    id: string;
    title: string;
    firstName: string;
    lastName: string;
    nickname: string | null;
    phone: string;
    nationalId?: string;
    addressLine?: string;
    subdistrict?: string;
    district?: string;
    province?: string;
    postalCode?: string;
  };
  vehicles: { id: string; type: string; plateNumber: string }[];
  /** สัญญาเช่า — จาก API เมื่อโหลดห้อง */
  waterMeterOnMoveIn?: number | null;
  electricMeterOnMoveIn?: number | null;
  leaseDocuments?: {
    invoice: string | null;
    moveInReceipt: string | null;
    depositReceipt: string | null;
    paymentReceipt: string | null;
  };
};

type Props = {
  roomId: string;
  rentals: RenterCardRental[];
};

export function RoomRenterCards({ roomId, rentals }: Props) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const maxPeople = 2;
  const canAddMore = rentals.length < maxPeople;

  async function removeRental(rentalId: string) {
    const ok = await swalConfirm(
      "จะปิดสัญญาเช่า — ห้องจะว่างเมื่อไม่มีผู้เข้าพักคนอื่น (ข้อมูลผู้เช่ายังอยู่ในระบบ)",
      "ปิดสัญญา / ย้ายออก?",
    );
    if (!ok) return;
    setBusyId(rentalId);
    try {
      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}`,
        { method: "DELETE", headers: { ...clientAuthHeaders() } },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg =
          typeof body?.message === "string"
            ? body.message
            : `ลบไม่สำเร็จ (${res.status})`;
        void swalAlert(msg, "error");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  if (!rentals.length) {
    return (
      <p className="text-center text-sm text-foreground/60">
        ยังไม่มีผู้เข้าพัก — กด &quot;เพิ่มผู้เข้าพัก&quot; ได้สูงสุด {maxPeople}{" "}
        คน
      </p>
    );
  }

  return (
    <div className="mt-6 grid w-full gap-3 text-left">
      {rentals.map((r, index) => {
        const name = `${r.renter.title}${r.renter.firstName} ${r.renter.lastName}`;
        const vehicleLabels = r.vehicles
          .map((v) =>
            `${v.plateNumber} (${v.type === "motorcycle" ? "มอเตอร์ไซต์" : "รถยนต์"})`,
          )
          .join(" · ");
        const started = new Date(r.startedAt).toLocaleDateString("th-TH", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });

        return (
          <div
            key={r.id}
            className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-950"
          >
            <Link
              href={`/dashboard/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(r.id)}`}
              className="block px-4 py-3 transition-colors hover:bg-neutral-50 dark:hover:bg-white/[0.04]"
            >
              <p className="text-xs font-medium text-foreground/50">
                ผู้เข้าพักคนที่ {index + 1}
              </p>
              <p className="mt-1 font-semibold text-foreground">{name}</p>
              {r.renter.nickname ? (
                <p className="text-xs text-foreground/60">
                  ({r.renter.nickname})
                </p>
              ) : null}
              <p className="mt-2 text-sm text-foreground/70">{r.renter.phone}</p>
              {vehicleLabels ? (
                <p className="mt-1 truncate text-xs text-foreground/55">
                  ยานพาหนะ: {vehicleLabels}
                </p>
              ) : (
                <p className="mt-1 text-xs text-foreground/45">ไม่มีข้อมูลรถ</p>
              )}
              <p className="mt-2 text-xs text-foreground/45">เข้าพัก: {started}</p>
              <p className="mt-2 text-xs font-medium text-brand">
                แตะการ์ดดูข้อมูลเพิ่มเติม →
              </p>
            </Link>
            <div className="flex gap-2 border-t border-neutral-100 px-3 py-2 dark:border-white/10">
              <Link
                href={`/dashboard/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(r.id)}/edit`}
                className="flex-1 rounded-lg bg-neutral-200 py-2 text-center text-xs font-semibold text-foreground hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
              >
                แก้ไข
              </Link>
              <button
                type="button"
                disabled={busyId === r.id}
                onClick={() => removeRental(r.id)}
                className="flex-1 rounded-lg border border-red-200 bg-white py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/30 dark:bg-neutral-950 dark:hover:bg-red-500/10"
              >
                {busyId === r.id ? "กำลังปิดสัญญา…" : "ปิดสัญญา"}
              </button>
            </div>
          </div>
        );
      })}
      {!canAddMore ? (
        <p className="text-center text-xs text-foreground/50">
          เต็มแล้ว (สูงสุด {maxPeople} คนต่อห้อง)
        </p>
      ) : null}
    </div>
  );
}
