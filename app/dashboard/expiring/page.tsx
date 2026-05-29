import Link from "next/link";
import { backendFetch } from "@/lib/server-backend-fetch";

type ExpiringLease = {
  rentalId: string;
  roomId: string;
  roomLabel: string;
  building: { id: string; name: string; code: string };
  leaseTermMonths: number;
  startedAt: string;
  expectedEndAt: string;
  daysLeft: number;
  phone: string;
  displayName: string;
};

export default async function ExpiringLeasesPage() {
  const res = await backendFetch("/reports/expiring-leases?withinDays=60");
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
    throw new Error(`โหลดสัญญาใกล้หมดอายุไม่สำเร็จ (${res.status})`);
  }
  const data = (await res.json()) as {
    withinDays: number;
    items: ExpiringLease[];
  };

  return (
    <div className="w-full">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          <span className="text-brand">สัญญาใกล้หมดอายุ</span>
        </h1>
        <p className="mt-2 max-w-2xl text-foreground/70">
          สัญญาที่ยังไม่ปิด และสิ้นสุดภายใน {data.withinDays} วัน (หรือเลยกำหนดแล้ว)
        </p>
      </header>

      {data.items.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-white px-4 py-8 text-center text-sm text-foreground/60 dark:border-white/10 dark:bg-neutral-950">
          ไม่มีสัญญาในช่วงนี้
        </p>
      ) : (
        <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-950">
          {data.items.map((row) => {
            const endLabel = new Date(row.expectedEndAt).toLocaleDateString(
              "th-TH",
              { day: "numeric", month: "long", year: "numeric" },
            );
            const urgency =
              row.daysLeft < 0
                ? "เลยกำหนด"
                : row.daysLeft <= 14
                  ? `เหลือ ${row.daysLeft} วัน`
                  : `เหลือ ${row.daysLeft} วัน`;
            return (
              <li key={row.rentalId} className="flex flex-wrap gap-3 px-4 py-4">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/dashboard/rooms/${encodeURIComponent(row.roomId)}/rentals/${encodeURIComponent(row.rentalId)}`}
                    className="font-semibold text-brand hover:underline"
                  >
                    {row.building.name} · ห้อง {row.roomLabel}
                  </Link>
                  <p className="mt-1 text-sm text-foreground/80">
                    {row.displayName}
                    {row.phone ? (
                      <span className="text-foreground/50"> · {row.phone}</span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-xs text-foreground/55">
                    สัญญา {row.leaseTermMonths} เดือน · สิ้นสุดโดยประมาณ {endLabel}
                  </p>
                </div>
                <span
                  className={
                    row.daysLeft < 0
                      ? "self-start rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800 dark:bg-red-500/20 dark:text-red-200"
                      : row.daysLeft <= 14
                        ? "self-start rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-100"
                        : "self-start rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-foreground/70 dark:bg-neutral-800"
                  }
                >
                  {urgency}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
