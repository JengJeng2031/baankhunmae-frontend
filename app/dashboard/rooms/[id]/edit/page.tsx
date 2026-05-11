import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerBackendUrl } from "@/lib/server-backend";
import { RoomEditForm } from "./room-edit-form";

type Props = { params: Promise<{ id: string }> };

export default async function RoomEditPage({ params }: Props) {
  const { id } = await params;
  const res = await fetch(`${getServerBackendUrl()}/rooms/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load room (${res.status})`);
  const room = (await res.json()) as {
    id: string;
    label: string;
    building: { name: string };
    rentCycle: "daily" | "monthly";
    priceBaht: number;
  };

  return (
    <div className="w-full">
      <div className="mb-2 ">
        <Link
          href={`/dashboard/rooms/${room.id}`}
          className="inline-flex items-center gap-2 rounded-md px-1 py-1 text-sm font-medium text-brand hover:text-brand-hover"
        >
          <i className="fa-solid fa-angle-left" aria-hidden="true" />
          <span>กลับ</span>
        </Link>
      </div>
      <p className="text-sm text-foreground/60">{room.building.name}</p>
      <h1 className="mt-2 text-2xl font-semibold text-foreground">
        แก้ไขห้อง {room.label}
      </h1>
      <RoomEditForm
        roomId={room.id}
        initial={{ rentCycle: room.rentCycle, priceBaht: room.priceBaht }}
      />
    </div>
  );
}

