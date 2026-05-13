import { notFound } from "next/navigation";
import { backendFetch } from "@/lib/server-backend-fetch";
import type { RenterCardRental } from "../room-renter-cards";
import { LeaseContractClient } from "./lease-contract-client";

type Props = { params: Promise<{ id: string }> };

export default async function RoomLeasePage({ params }: Props) {
  const { id } = await params;
  const res = await backendFetch(`/rooms/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load room (${res.status})`);

  const room = (await res.json()) as {
    id: string;
    priceBaht: number;
    rentCycle: "daily" | "monthly";
    activeRentals: RenterCardRental[];
  };

  const rentals = (room.activeRentals ?? []).map((r) => ({
    ...r,
    leaseTermMonths: r.leaseTermMonths ?? 12,
    leaseExpectedEndAt: r.leaseExpectedEndAt ?? null,
    waterMeterOnMoveIn: r.waterMeterOnMoveIn ?? null,
    electricMeterOnMoveIn: r.electricMeterOnMoveIn ?? null,
    leaseDocuments: r.leaseDocuments ?? {
      invoice: null,
      moveInReceipt: null,
      depositReceipt: null,
      paymentReceipt: null,
    },
  }));

  return (
    <div className="w-full">
      <p className="mt-4 text-left text-sm text-foreground/65">
        สรุปค่าเช่าและเงินประกันห้องคำนวณจากราคาห้องปัจจุบัน — กดขยายแต่ละหัวข้อเพื่อแนบหลักฐานเอกสาร
      </p>
      <LeaseContractClient
        roomId={room.id}
        roomPriceBaht={room.priceBaht}
        roomRentCycle={room.rentCycle}
        rentals={rentals}
      />
    </div>
  );
}
