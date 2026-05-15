import { notFound } from "next/navigation";
import { backendFetch } from "@/lib/server-backend-fetch";
import type { RenterCardRental } from "../room-renter-cards";
import { LeaseContractClient } from "./lease-contract-client";
import { PrintLeaseContractButton } from "./print-lease-contract-button";

type Props = { params: Promise<{ id: string }> };

export default async function RoomLeasePage({ params }: Props) {
  const { id } = await params;
  const res = await backendFetch(`/rooms/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load room (${res.status})`);

  const room = (await res.json()) as {
    id: string;
    building: { name: string };
    label: string;
    priceBaht: number;
    rentCycle: "daily" | "monthly";
    inventoryItems: { name: string }[];
    activeRentals: RenterCardRental[];
  };

  const inventoryNames = (room.inventoryItems ?? []).map((it) => it.name);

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
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <p className="max-w-2xl text-left text-sm leading-relaxed text-foreground/65">
          สรุปค่าเช่าและเงินประกันห้องคำนวณจากราคาห้องปัจจุบัน — กดขยายแต่ละหัวข้อเพื่อแนบหลักฐานเอกสาร
        </p>
        <div className="shrink-0 self-end sm:self-start">
          <PrintLeaseContractButton />
        </div>
      </div>
      <LeaseContractClient
        roomId={room.id}
        buildingName={room.building.name}
        roomLabel={room.label}
        roomPriceBaht={room.priceBaht}
        roomRentCycle={room.rentCycle}
        inventoryNames={inventoryNames}
        rentals={rentals}
      />
    </div>
  );
}
