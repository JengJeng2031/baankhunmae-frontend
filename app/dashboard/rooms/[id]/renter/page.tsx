import { notFound } from "next/navigation";
import { DashboardBackLink } from "@/components/dashboard-back-link";
import { formatRoomAddressDisplay } from "@/lib/room-display";
import { backendFetch } from "@/lib/server-backend-fetch";
import { RenterForm } from "./renter-form";

type Props = { params: Promise<{ id: string }> };

export default async function AddRenterPage({ params }: Props) {
  const { id } = await params;
  const res = await backendFetch(`/rooms/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load room (${res.status})`);
  const room = (await res.json()) as {
    label: string;
    building: { id: string; code: string; name: string };
  };

  const roomDisplay = formatRoomAddressDisplay(room.label, {
    id: room.building.id,
    code: room.building.code,
  });

  return (
    <div className="w-full">
      <div className="mb-5">
        <DashboardBackLink
          href={`/dashboard/rooms/${encodeURIComponent(id)}`}
          destinationHint={`${room.building.name} · ${roomDisplay}`}
        />
      </div>
      <h1 className="text-2xl font-semibold text-foreground">เพิ่มข้อมูลผู้เช่า</h1>
      <RenterForm roomId={id} />
    </div>
  );
}

