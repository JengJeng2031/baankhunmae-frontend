import Link from "next/link";
import { backendFetch } from "@/lib/server-backend-fetch";

type Overview = {
  totalRooms: number;
  roomsByStatus: {
    vacant: number;
    occupied: number;
    occupied_warn: number;
  };
  activeRentals: number;
  endedRentals: number;
  totalRenters: number;
  buildings: { id: string; code: string; name: string; roomCount: number }[];
};

function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: number | string;
  hint?: string;
  tone?: "neutral" | "brand" | "warn";
}) {
  const toneCls =
    tone === "brand"
      ? "border-brand/30 bg-brand/10 dark:bg-brand/15"
      : tone === "warn"
        ? "border-[#d96a5c]/35 bg-[#d96a5c]/10 dark:bg-[#c45c50]/15"
        : "border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-950";
  return (
    <div
      className={`rounded-xl border p-4 shadow-sm ${toneCls}`}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-foreground/50">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-xs leading-relaxed text-foreground/55">{hint}</p>
      ) : null}
    </div>
  );
}

export default async function OverviewPage() {
  const res = await backendFetch("/reports/overview");
  if (res.status === 401) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        เซสชันหมดอายุหรือไม่มีสิทธิ์ — กรุณา{" "}
        <Link href="/login" className="font-semibold underline">
          ล็อกอินใหม่
        </Link>
      </div>
    );
  }
  if (!res.ok) {
    throw new Error(`โหลดภาพรวมไม่สำเร็จ (${res.status})`);
  }
  const data = (await res.json()) as Overview;

  return (
    <div className="w-full">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          <span className="text-brand">ภาพรวม</span>
        </h1>
        <p className="mt-2 max-w-2xl text-foreground/70">
          ตัวเลขสรุปจากฐานข้อมูลปัจจุบัน — อ่านง่าย ไม่แสดงชื่อหรือข้อมูลส่วนบุคคล
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="ห้องทั้งหมด" value={data.totalRooms} />
        <StatCard
          label="ห้องว่าง"
          value={data.roomsByStatus.vacant}
          tone="neutral"
        />
        <StatCard
          label="มีผู้เข้าพัก"
          value={data.roomsByStatus.occupied}
          tone="brand"
        />
        <StatCard
          label="ต้องติดตาม"
          value={data.roomsByStatus.occupied_warn}
          tone="warn"
          hint="ตั้งจากหน้าห้องหรือแก้ไขห้อง"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/dashboard/follow-up"
          className="inline-flex items-center rounded-lg border border-[#d96a5c]/35 bg-[#d96a5c]/10 px-4 py-2.5 text-sm font-semibold text-[#b85a4e] hover:bg-[#d96a5c]/18 dark:text-[#e8a89e]"
        >
          ดูห้องต้องติดตาม ({data.roomsByStatus.occupied_warn})
        </Link>
        <Link
          href="/dashboard/expiring"
          className="inline-flex items-center rounded-lg border border-brand/35 bg-brand/10 px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-brand/18"
        >
          สัญญาใกล้หมดอายุ (60 วัน)
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="สัญญาเช่าที่กำลังอยู่"
          value={data.activeRentals}
          hint="ผู้เข้าพักที่ยังไม่ปิดสัญญา"
        />
        <StatCard
          label="สัญญาที่ปิดแล้ว (สะสม)"
          value={data.endedRentals}
        />
        <StatCard
          label="เรกคอร์ดผู้เช่า (สะสม)"
          value={data.totalRenters}
          hint="จำนวนแถวผู้เช่าในฐานข้อมูล ไม่ใช่จำนวนคนที่อยู่ตอนนี้"
        />
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-foreground">แยกตามอาคาร</h2>
        <p className="mt-1 text-sm text-foreground/60">
          จำนวนห้องที่ลงทะเบียนในแต่ละอาคาร
        </p>
        <ul className="mt-4 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-950">
          {data.buildings.map((b) => (
            <li
              key={b.id}
              className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
            >
              <span className="font-medium text-foreground">{b.name}</span>
              <span className="tabular-nums text-foreground/70">
                {b.roomCount} ห้อง
              </span>
            </li>
          ))}
        </ul>
      </section>

    </div>
  );
}
