import { notFound } from "next/navigation";
import { backendFetch } from "@/lib/server-backend-fetch";
import {
  RoomInventoryClient,
  type InventoryRow,
} from "./room-inventory-client";

type Props = { params: Promise<{ id: string }> };

export default async function RoomInventoryPage({ params }: Props) {
  const { id } = await params;
  const res = await backendFetch(`/rooms/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load room (${res.status})`);

  const room = (await res.json()) as {
    id: string;
    inventoryItems: InventoryRow[];
  };

  return (
    <div className="w-full">
      <p className="mt-4 text-left text-sm text-foreground/65">
        บันทึกของที่มีในห้องเพื่อใช้อ้างอิงตอนตรวจรับห้องหรือซ่อมแซม
      </p>
      <RoomInventoryClient
        roomId={room.id}
        initialItems={room.inventoryItems ?? []}
      />
    </div>
  );
}
