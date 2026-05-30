import { notFound } from "next/navigation";
import { DashboardBackLink } from "@/components/dashboard-back-link";
import { backendFetch } from "@/lib/server-backend-fetch";
import { AdminEditForm } from "../../admin-edit-form";

type Props = { params: Promise<{ id: string }> };

export default async function AdminEditPage({ params }: Props) {
  const { id } = await params;
  const res = await backendFetch(`/admins/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) {
    throw new Error(`โหลดข้อมูลผู้ดูแลไม่สำเร็จ (${res.status})`);
  }

  const admin = (await res.json()) as {
    id: string;
    email: string;
    displayName: string;
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <DashboardBackLink
          href="/dashboard/admins"
          label="กลับรายชื่อผู้ดูแล"
          destinationHint="จัดการผู้ดูแล"
        />
      </div>
      <h1 className="text-2xl font-semibold text-foreground">
        แก้ไขผู้ดูแล
      </h1>
      <p className="mt-1 text-sm text-foreground/60">{admin.email}</p>
      <div className="mt-8">
        <AdminEditForm
          adminId={admin.id}
          initial={{
            displayName: admin.displayName,
            email: admin.email,
          }}
        />
      </div>
    </div>
  );
}
