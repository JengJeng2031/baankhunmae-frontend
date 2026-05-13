import Link from "next/link";
import { DashboardBackLink } from "@/components/dashboard-back-link";
import { backendFetch } from "@/lib/server-backend-fetch";

type AuditItem = {
  id: string;
  createdAt: string;
  action: string;
  actorUserId: string | null;
  actorEmail: string | null;
  entityType: string | null;
  entityId: string | null;
  summaryTh: string;
  meta: unknown;
};

function formatWhen(iso: string) {
  try {
    return new Date(iso).toLocaleString("th-TH", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default async function AuditPage() {
  const res = await backendFetch("/audit/logs?take=80");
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
    const raw = await res.text();
    let hint = "";
    try {
      const j = JSON.parse(raw) as { message?: unknown };
      if (typeof j?.message === "string") hint = j.message;
      else if (Array.isArray(j?.message))
        hint = j.message.map(String).join(" ");
    } catch {
      hint = raw.slice(0, 200);
    }
    throw new Error(
      [
        `โหลดประวัติไม่สำเร็จ (${res.status})`,
        hint ? `— ${hint}` : "",
      ].join(" "),
    );
  }
  const json = (await res.json()) as {
    items: AuditItem[];
    migrationPending?: boolean;
    noticeTh?: string;
  };
  const { items, migrationPending, noticeTh } = json;

  return (
    <div className="w-full">
      <div className="mb-6">
        <DashboardBackLink
          href="/dashboard/overview"
          destinationHint="ภาพรวม · สรุปตัวเลขห้อง"
        />
      </div>
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          <span className="text-brand">ประวัติ / Audit</span>
        </h1>
        <p className="mt-2 max-w-2xl text-foreground/70">
          บันทึกการกระทำสำคัญในระบบ — ไม่เก็บเลขบัตร ที่อยู่ หรือ payload ฟอร์มในประวัตินี้
        </p>
      </header>

      {migrationPending && noticeTh ? (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-100">
          <p className="font-medium">ฐานข้อมูลยังไม่มีตารางประวัติ</p>
          <p className="mt-1 opacity-90">{noticeTh}</p>
          <p className="mt-2 font-mono text-xs opacity-80">
            {"cd baankhunmae-backend && npx prisma migrate deploy"}
          </p>
        </div>
      ) : null}

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-8 text-center text-sm text-foreground/60 dark:border-white/15 dark:bg-white/[0.03]">
          {migrationPending
            ? "หลังรัน migration แล้ว ให้รีเฟรชหน้านี้ — บันทึกใหม่จะแสดงที่นี่"
            : "ยังไม่มีบันทึก — การแก้ไขหลังอัปเดตนี้จะแสดงที่นี่"}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-950">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-foreground/55 dark:border-white/10 dark:bg-white/[0.04]">
                <th className="px-4 py-3">เวลา</th>
                <th className="px-4 py-3">การกระทำ</th>
                <th className="px-4 py-3">สรุป</th>
                <th className="px-4 py-3">โดย</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
              {items.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-foreground/70">
                    {formatWhen(row.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs text-foreground dark:bg-white/10">
                      {row.action}
                    </code>
                    {row.entityType ? (
                      <span className="mt-1 block text-xs text-foreground/50">
                        {row.entityType}
                        {row.entityId
                          ? ` · ${row.entityId.slice(0, 10)}…`
                          : null}
                      </span>
                    ) : null}
                  </td>
                  <td className="max-w-md px-4 py-3 text-foreground">
                    {row.summaryTh}
                  </td>
                  <td className="px-4 py-3 text-foreground/65">
                    {row.actorEmail || row.actorUserId?.slice(0, 8) || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-8 text-center text-xs text-foreground/50">
        แสดงล่าสุด 80 รายการ
      </p>
    </div>
  );
}
