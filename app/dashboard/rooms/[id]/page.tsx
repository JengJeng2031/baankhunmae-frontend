import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerBackendUrl } from "@/lib/server-backend";
import type { RoomStatus } from "../../floor-plan-data";

type Props = { params: Promise<{ id: string }> };
function statusLabelTh(status: RoomStatus): string {
  switch (status) {
    case "vacant":
      return "ห้องว่าง";
    case "occupied":
      return "มีผู้เข้าพัก";
    case "occupied_warn":
      return "ต้องติดตาม / ค้างชำระ";
    default:
      return "—";
  }
}

export default async function RoomDetailPage({ params }: Props) {
  const { id } = await params;
  const res = await fetch(
    `${getServerBackendUrl()}/rooms/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  );
  if (res.status === 404) notFound();
  if (!res.ok) {
    throw new Error(`Failed to load room (${res.status})`);
  }
  const room = (await res.json()) as {
    id: string;
    floor: number;
    label: string;
    status: RoomStatus;
  };

  return (
    <div className="mx-auto max-w-lg text-center">
      <p className="text-sm text-foreground/60">
        ชั้นที่ {room.floor} · ห้อง {room.label}
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-foreground">
        ห้อง {room.label}
      </h1>
      <p className="mt-3 text-sm font-medium text-brand">
        {statusLabelTh(room.status)}
      </p>
      <p className="mt-8 text-sm text-foreground/55">
        เชื่อมการจอง การชำระเงิน หรือข้อมูลผู้เข้าพักได้ที่นี่
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-block text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-hover"
      >
        ← กลับแผนผังห้อง
      </Link>
    </div>
  );
}
