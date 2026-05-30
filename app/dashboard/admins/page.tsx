import Link from "next/link";
import { DashboardBackLink } from "@/components/dashboard-back-link";
import { PaginationBar } from "@/components/pagination-bar";
import { backendFetch } from "@/lib/server-backend-fetch";
import { AdminRowActions } from "./admin-row-actions";

type AdminRow = {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
};

type Props = {
  searchParams: Promise<{ page?: string }>;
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

export default async function AdminsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const pageSize = 10;

  const res = await backendFetch(
    `/admins?page=${page}&pageSize=${pageSize}`,
  );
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
    throw new Error(`โหลดรายชื่อผู้ดูแลไม่สำเร็จ (${res.status})`);
  }

  const data = (await res.json()) as {
    items: AdminRow[];
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    actorId: string | null;
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <DashboardBackLink
          href="/dashboard/overview"
          destinationHint="ภาพรวม"
        />
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            <span className="text-brand">จัดการผู้ดูแล</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-foreground/70">
            บัญชีผู้ดูแลที่ล็อกอินเข้าระบบหอพักได้
          </p>
        </header>
        <Link
          href="/dashboard/admins/new"
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground hover:bg-brand-hover sm:self-center"
        >
          <span aria-hidden className="text-lg leading-none">
            +
          </span>
          เพิ่มผู้ดูแล
        </Link>
      </div>

      {data.items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-10 text-center text-sm text-foreground/60 dark:border-white/15 dark:bg-white/[0.03]">
          ยังไม่มีผู้ดูแลในระบบ — กด &quot;เพิ่มผู้ดูแล&quot; เพื่อสร้างบัญชีแรก
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-950">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-foreground/55 dark:border-white/10 dark:bg-white/[0.04]">
                <th className="px-4 py-3">ชื่อ</th>
                <th className="px-4 py-3">อีเมล</th>
                <th className="px-4 py-3">สร้างเมื่อ</th>
                <th className="px-4 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
              {data.items.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {row.displayName}
                    {data.actorId === row.id ? (
                      <span className="ml-2 text-xs font-normal text-foreground/50">
                        (คุณ)
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-foreground/80">{row.email}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-foreground/65">
                    {formatWhen(row.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <AdminRowActions
                      adminId={row.id}
                      displayName={row.displayName}
                      isSelf={data.actorId === row.id}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8">
        <PaginationBar
          basePath="/dashboard/admins"
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
        />
      </div>
    </div>
  );
}
