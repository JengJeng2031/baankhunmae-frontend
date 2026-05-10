import { Suspense } from "react";
import { FloorPlan } from "./floor-plan";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          <span className="text-brand">แผนผังห้อง</span>
        </h1>
        <p className="mt-2 text-foreground/70">
          แต่ละชั้นมี 8 ห้อง — คลิกห้องเพื่อดูรายละเอียด
        </p>
      </header>
      <Suspense
        fallback={
          <p className="text-sm text-foreground/60">กำลังโหลดแผนผังห้อง…</p>
        }
      >
        <FloorPlan />
      </Suspense>
    </div>
  );
}