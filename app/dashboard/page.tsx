import { RoomShowcase } from "./room-showcase";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <header className="mb-2">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">
          <span className="text-brand">แผนผังห้อง</span>
        </h1>
        <p className="mt-2 text-foreground/70">
          เลือกห้องที่ต้องการจองหรือดูรายละเอียดด้านล่าง
        </p>
      </header>
      <RoomShowcase />
    </div>
  );
}
