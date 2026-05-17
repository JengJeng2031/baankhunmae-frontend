import { DashboardBackLink } from "@/components/dashboard-back-link";
import { AdminCreateForm } from "./admin-create-form";

export default function AdminCreatePage() {
  return (
    <div className="w-full">
      <div className="mb-6">
        <DashboardBackLink
          href="/dashboard/admins"
          label="กลับรายชื่อผู้ดูแล"
          destinationHint="จัดการผู้ดูแล"
        />
      </div>
      <header className="mb-8 text-left">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          เพิ่มผู้ดูแล
        </h1>
        <p className="mt-2 text-sm text-foreground/70">
          กรอกข้อมูลบัญชีสำหรับเข้าใช้งานระบบหลังบ้าน
        </p>
      </header>
      <AdminCreateForm />
    </div>
  );
}
