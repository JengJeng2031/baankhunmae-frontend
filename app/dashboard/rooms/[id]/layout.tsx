import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { backendFetch } from "@/lib/server-backend-fetch";
import { RoomSubnav } from "./room-subnav";

type Props = {
  children: ReactNode;
  params: Promise<{ id: string }>;
};

export default async function RoomSectionLayout({ children, params }: Props) {
  const { id } = await params;
  const res = await backendFetch(`/rooms/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) {
    throw new Error(`Failed to load room (${res.status})`);
  }
  const room = (await res.json()) as {
    id: string;
    label: string;
    building: { name: string };
  };

  return (
    <div className="w-full pb-10">
      <p className="text-sm text-foreground/60">
        {room.building.name} · ห้อง {room.label}
      </p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
        ห้อง {room.label}
      </h1>
      <RoomSubnav roomId={room.id} />
      {children}
    </div>
  );
}
