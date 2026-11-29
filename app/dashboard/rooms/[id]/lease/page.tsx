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
    building: { id: string; code: string; name: string };
    label: string;
    priceBaht: number;
    rentCycle: "daily" | "monthly";
    inventoryItems: {
      name: string;
      quantity: number;
      note: string | null;
    }[];
    activeRentals: RenterCardRental[];
  };

  const inventoryItems = (room.inventoryItems ?? []).map((it) => ({
    name: it.name,
    quantity: it.quantity,
    note: it.note ?? null,
  }));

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
      <p className="mt-4 max-w-2xl text-left text-sm leading-relaxed text-foreground/65">
        สรุปค่าเช่าและเงินประกันห้อง · พิมพ์สัญญา ใบแจ้งหนี้ หรือใบเสร็จจากส่วน
        ส่วน “พิมพ์ / ดาวน์โหลดเอกสาร” — แนบหลักฐานสแกนได้ที่หัวข้อด้านล่าง
      </p>
      <LeaseContractClient
        roomId={room.id}
        building={room.building}
        roomLabel={room.label}
        roomPriceBaht={room.priceBaht}
        roomRentCycle={room.rentCycle}
        inventoryItems={inventoryItems}
        rentals={rentals}
      />
    </div>
  );
}
