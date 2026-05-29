import Link from "next/link";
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
  if (res.status === 401) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        เซสชันหมดอายุ —{" "}
        <Link href="/login" className="font-semibold underline">
          ล็อกอินใหม่
        </Link>
      </div>
    );
  }
  if (!res.ok) {
    throw new Error(`โหลดรายการติดตามไม่สำเร็จ (${res.status})`);
  }
  const rooms = (await res.json()) as FollowUpRoom[];

  return (
    <div className="w-full">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          <span className="text-[#d96a5c]">ห้องต้องติดตาม</span>
        </h1>
        <p className="mt-2 max-w-2xl text-foreground/70">
          ห้องที่ admin ตั้งสถานะ &quot;ต้องติดตาม&quot; — แสดงบนแผนผังสีส้ม
        </p>
      </header>

      {rooms.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-white px-4 py-8 text-center text-sm text-foreground/60 dark:border-white/10 dark:bg-neutral-950">
          ไม่มีห้องในสถานะต้องติดตาม
        </p>
      ) : (
        <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-950">
          {rooms.map((room) => (
            <li key={room.id} className="px-4 py-4">
              <Link
                href={`/dashboard/rooms/${encodeURIComponent(room.id)}`}
                className="font-semibold text-brand hover:underline"
              >
                {room.building.name} · ห้อง {room.label}
              </Link>
              <p className="mt-1 text-xs text-foreground/55">
                ผู้เข้าพัก {room.activeCount} คน
              </p>
              <ul className="mt-2 space-y-1 text-sm text-foreground/80">
                {room.occupants.map((o) => (
                  <li key={o.rentalId}>
                    {o.displayName}
                    {o.phone ? (
                      <span className="text-foreground/50"> · {o.phone}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
