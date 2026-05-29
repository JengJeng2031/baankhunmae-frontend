import Link from "next/link";
import { notFound } from "next/navigation";
import { backendFetch } from "@/lib/server-backend-fetch";
import type { RoomStatus } from "../../floor-plan-data";
import { RoomEndedRentals } from "./room-ended-rentals";
import { RoomFollowUpToggle } from "./room-follow-up-toggle";
import { RoomRenterCards, type RenterCardRental } from "./room-renter-cards";

type Props = { params: Promise<{ id: string }> };

function statusLabelTh(status: RoomStatus): string {
  switch (status) {
    case "vacant":
      return "ห้องว่าง";
    case "occupied":
      return "มีผู้เข้าพัก";
    case "occupied_warn":
      return "ต้องติดตาม";
    default:
      return "—";
  }
}

export default async function RoomDetailPage({ params }: Props) {
  const { id } = await params;
  const res = await backendFetch(`/rooms/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) {
    throw new Error(`Failed to load room (${res.status})`);
  }
  const room = (await res.json()) as {
    id: string;
    building: { id: string; code: string; name: string };
    floor: number;
    label: string;
    status: RoomStatus;
    rentCycle: "daily" | "monthly";
    priceBaht: number;
    activeRentals: RenterCardRental[];
    endedRentals?: {
      id: string;
      startedAt: string;
      endedAt: string | null;
      renter: { title: string; firstName: string; lastName: string };
    }[];
  };

  const renters = room.activeRentals ?? [];
  const maxOccupants = 2;
  const canAddMore = renters.length < maxOccupants;

  return (
    <div className="w-full text-center">
      <p
        className={
          room.status === "occupied_warn"
            ? "mt-4 text-sm font-semibold text-[#d96a5c]"
            : "mt-4 text-sm font-medium text-brand"
        }
      >
        {statusLabelTh(room.status)}
      </p>
      <RoomFollowUpToggle
        roomId={room.id}
        status={room.status}
        hasActiveRentals={renters.length > 0}
      />

      <p className="mt-3 text-sm text-foreground/70">
        ราคา:{" "}
        <span className="font-semibold">
          {room.priceBaht.toLocaleString("th-TH")}
        </span>{" "}
        {room.rentCycle === "daily" ? "/ วัน" : "/ เดือน"}
      </p>

      <h2 className="mt-8 text-base font-semibold text-foreground">
        ผู้เข้าพักในห้อง ({renters.length}/{maxOccupants})
      </h2>
      <RoomRenterCards roomId={room.id} rentals={renters} />

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href={`/dashboard/rooms/${room.id}/edit`}
          className="inline-flex min-w-[180px] items-center justify-center rounded-lg bg-neutral-200 px-4 py-2 text-sm font-semibold text-foreground hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
        >
          แก้ไขข้อมูลห้อง
        </Link>
        <Link
          href={`/dashboard/rooms/${room.id}/renter`}
          aria-disabled={!canAddMore}
          className={
            canAddMore
              ? "inline-flex min-w-[180px] items-center justify-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:bg-brand-hover"
              : "pointer-events-none inline-flex min-w-[180px] items-center justify-center rounded-lg bg-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400"
          }
        >
          เพิ่มผู้เข้าพัก
        </Link>
      </div>
      {!canAddMore ? (
        <p className="mt-2 text-xs text-foreground/50">
          เพิ่มผู้เข้าพักได้สูงสุด {maxOccupants} คนต่อห้อง — ถ้าต้องเปลี่ยนคน
          ให้ปิดสัญญารายการเดิมก่อน
        </p>
      ) : null}

      <RoomEndedRentals roomId={room.id} rentals={room.endedRentals ?? []} />
    </div>
  );
}
