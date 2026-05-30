import { notFound } from "next/navigation";
import { DashboardBackLink } from "@/components/dashboard-back-link";
import { formatRoomAddressDisplay } from "@/lib/room-display";
import { backendFetch } from "@/lib/server-backend-fetch";
import { RoomEditForm } from "./room-edit-form";

type Props = { params: Promise<{ id: string }> };

export default async function RoomEditPage({ params }: Props) {
  const { id } = await params;
  const res = await backendFetch(`/rooms/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load room (${res.status})`);
  const room = (await res.json()) as {
    id: string;
    label: string;
    building: { id: string; code: string; name: string };
    rentCycle: "daily" | "monthly";
    priceBaht: number;
  };

  const roomDisplay = formatRoomAddressDisplay(room.label, {
    id: room.building.id,
    code: room.building.code,
  });

  return (
    <div className="w-full">
      <div className="mb-5">
        <DashboardBackLink
          href={`/dashboard/rooms/${encodeURIComponent(room.id)}`}
          destinationHint={`${room.building.name} · ${roomDisplay}`}
        />
      </div>
      <p className="text-sm text-foreground/60">{room.building.name}</p>
      <h1 className="mt-2 text-2xl font-semibold text-foreground">
        แก้ไขห้อง {roomDisplay}
      </h1>
      <RoomEditForm
        roomId={room.id}
        initial={{ rentCycle: room.rentCycle, priceBaht: room.priceBaht }}
      />
    </div>
  );
}

