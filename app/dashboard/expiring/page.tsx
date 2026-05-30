import Link from "next/link";
import { formatRoomAddressDisplay } from "@/lib/room-display";
import { backendFetch } from "@/lib/server-backend-fetch";

type ExpiringRow = {
  rentalId: string;
  roomId: string;
  roomLabel: string;
  building: { id: string; code: string; name: string };
  leaseTermMonths: number;
  startedAt: string;
  expectedEndAt: string;
  daysLeft: number;
  phone: string;
  displayName: string;
};

function daysLeftLabel(days: number): string {
  if (days < 0) return `เลยกำหนด ${Math.abs(days)} วัน`;
  if (days === 0) return "ครบกำหนดวันนี้";
  return `เหลือ ${days} วัน`;
}

export default async function ExpiringLeasesPage() {
  const res = await backendFetch("/reports/expiring-leases?withinDays=60");
  if (!res.ok) {
    throw new Error(`โหลดรายการไม่สำเร็จ (${res.status})`);
  }
  const data = (await res.json()) as {
    withinDays: number;
    items: ExpiringRow[];
  };

  return (
    <div className="w-full">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          <span className="text-brand">สัญญาใกล้หมดอายุ</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-foreground/70">
          สัญญาที่ยังไม่ปิด และสิ้นสุดภายใน {data.withinDays} วัน
          (รวมเลยกำหนดแล้ว)
        </p>
      </header>

      {data.items.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-white px-4 py-8 text-center text-sm text-foreground/60 dark:border-white/10 dark:bg-neutral-950">
          ไม่มีสัญญาในช่วงเวลานี้
        </p>
      ) : (
        <ul className="space-y-3">
          {data.items.map((row) => {
            const display = formatRoomAddressDisplay(row.roomLabel, {
              id: row.building.id,
              code: row.building.code,
            });
            const endLabel = new Date(row.expectedEndAt).toLocaleDateString(
              "th-TH",
              { day: "numeric", month: "short", year: "numeric" },
            );
            const overdue = row.daysLeft < 0;
            return (
              <li
                key={row.rentalId}
                className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-950"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-foreground/50">
                      {row.building.name} · {display}
                    </p>
                    <Link
                      href={`/dashboard/rooms/${encodeURIComponent(row.roomId)}/rentals/${encodeURIComponent(row.rentalId)}`}
                      className="mt-1 block font-semibold text-foreground hover:text-brand"
                    >
                      {row.displayName}
                    </Link>
                    <p className="mt-1 text-sm text-foreground/65">
                      สัญญา {row.leaseTermMonths} เดือน · สิ้นสุดโดยประมาณ{" "}
                      {endLabel}
                    </p>
                    <a
                      href={`tel:${row.phone}`}
                      className="mt-1 inline-block text-sm text-foreground/70 hover:text-brand"
                    >
                      {row.phone}
                    </a>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      overdue
                        ? "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300"
                        : row.daysLeft <= 14
                          ? "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
                          : "bg-neutral-100 text-foreground/80 dark:bg-white/10"
                    }`}
                  >
                    {daysLeftLabel(row.daysLeft)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
