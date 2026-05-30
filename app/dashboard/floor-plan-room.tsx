import Link from "next/link";
import { formatRoomAddressDisplay } from "@/lib/room-display";
import type { FloorRoom, RoomStatus } from "./floor-plan-data";
import { OccupantIcon } from "./occupant-icon";

function statusClasses(status: RoomStatus): string {
  switch (status) {
    case "vacant":
      return "bg-neutral-400 text-white dark:bg-neutral-600";
    case "occupied":
      return "bg-brand text-brand-foreground";
    case "occupied_warn":
      return "bg-[#d96a5c] text-white dark:bg-[#c45c50]";
    default:
      return "bg-neutral-400 text-white";
  }
}

type Props = {
  room: FloorRoom;
  building: { id: string; code: string };
};

export function FloorPlanRoom({ room, building }: Props) {
  const roomTitle = formatRoomAddressDisplay(room.label, building);
  const showIcon = room.status !== "vacant";
  const priceLabel =
    room.rentCycle === "daily"
      ? `${room.priceBaht.toLocaleString("th-TH")} / วัน`
      : `${room.priceBaht.toLocaleString("th-TH")} / เดือน`;

  return (
    <div className="flex min-w-0 flex-col items-center gap-2">
      <span
        className="max-w-full truncate text-center text-xs font-medium text-foreground sm:text-sm"
        title={roomTitle}
      >
        {roomTitle}
      </span>
      <span className="text-[11px] font-medium text-foreground/60 sm:text-xs">
        {priceLabel}
      </span>
      <Link
        href={`/dashboard/rooms/${room.id}`}
        className={`flex aspect-square w-full max-w-[5.5rem] flex-col items-center justify-center rounded-xl text-center text-xs font-semibold shadow-sm transition-[transform,box-shadow] hover:scale-[1.02] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:max-w-[6.5rem] ${statusClasses(room.status)}`}
      >
        {showIcon ? (
          <OccupantIcon className="h-9 w-9 sm:h-10 sm:w-10" />
        ) : (
          <span className="px-1.5 text-[11px] leading-tight sm:text-xs">
            ห้องว่าง
          </span>
        )}
      </Link>
    </div>
  );
}
