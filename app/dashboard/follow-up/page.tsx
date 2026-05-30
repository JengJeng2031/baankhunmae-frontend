import Link from "next/link";
import { formatRoomAddressDisplay } from "@/lib/room-display";
import { backendFetch } from "@/lib/server-backend-fetch";

type FollowUpRoom = {
  id: string;
  label: string;
  building: { id: string; code: string; name: string };
  activeCount: number;
  occupants: {
    rentalId: string;
    phone: string;
    displayName: string;
  }[];
};

export default async function FollowUpPage() {
  const res = await backendFetch("/reports/follow-up-rooms");
  if (!res.ok) {
    throw new Error(`โหลดรายการไม่สำเร็จ (${res.status})`);
  }
  const rooms = (await res.json()) as FollowUpRoom[];

  return (
    <div className="w-full">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          <span className="text-[#d96a5c]">ห้องต้องติดตาม</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-foreground/70">
          ห้องที่ admin ตั้งสถานะต้องติดตาม — ไม่ผู่กับระบบชำระเงิน
        </p>
      </header>

      {rooms.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-white px-4 py-8 text-center text-sm text-foreground/60 dark:border-white/10 dark:bg-neutral-950">
          ไม่มีห้องในสถานะต้องติดตาม
        </p>
      ) : (
        <ul className="space-y-4">
          {rooms.map((room) => {
            const display = formatRoomAddressDisplay(room.label, {
              id: room.building.id,
              code: room.building.code,
            });
            return (
              <li
                key={room.id}
                className="rounded-xl border border-[#d96a5c]/30 bg-white p-4 shadow-sm dark:border-[#d96a5c]/25 dark:bg-neutral-950"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-foreground/50">
                      {room.building.name}
                    </p>
                    <Link
                      href={`/dashboard/rooms/${encodeURIComponent(room.id)}`}
                      className="mt-1 text-lg font-semibold text-foreground hover:text-brand"
                    >
                      {display}
                    </Link>
                    <p className="mt-1 text-xs text-foreground/55">
                      ผู้เข้าพัก {room.activeCount} คน
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/rooms/${encodeURIComponent(room.id)}`}
                    className="shrink-0 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
                  >
                    เปิดห้อง
                  </Link>
                </div>
                {room.occupants.length > 0 ? (
                  <ul className="mt-4 space-y-2 border-t border-neutral-100 pt-3 dark:border-white/10">
                    {room.occupants.map((o) => (
                      <li
                        key={o.rentalId}
                        className="flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <Link
                          href={`/dashboard/rooms/${encodeURIComponent(room.id)}/rentals/${encodeURIComponent(o.rentalId)}`}
                          className="font-medium text-foreground hover:text-brand"
                        >
                          {o.displayName}
                        </Link>
                        <a
                          href={`tel:${o.phone}`}
                          className="text-foreground/70 hover:text-brand"
                        >
                          {o.phone}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
