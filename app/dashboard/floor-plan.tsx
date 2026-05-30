import { backendFetch } from "@/lib/server-backend-fetch";
import { FloorPlanRoom } from "./floor-plan-room";
import type { FloorSection } from "./floor-plan-data";

async function fetchFloorPlan(): Promise<FloorSection[]> {
  const res = await backendFetch("/rooms/floors");
  if (!res.ok) {
    throw new Error(
      `Failed to load floor plan (${res.status}). ล็อกอินใหม่หรือตรวจสอบว่า API รันอยู่`,
    );
  }
  return res.json() as Promise<FloorSection[]>;
}
export async function FloorPlan() {
  const floorPlan = await fetchFloorPlan();

  return (
    
    <div className="space-y-10">
      {floorPlan.map((section) => (
        <section key={section.building.id} className="space-y-4">
          <div className="rounded-lg bg-neutral-200/90 px-4 py-2.5 dark:bg-neutral-800/90">
            <h2 className="text-base font-semibold text-foreground sm:text-lg">
              {section.building.name}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {section.rooms.map((room) => (
              <FloorPlanRoom
                key={room.id}
                room={room}
                building={section.building}
              />
            ))}
          </div>
        </section>
      ))}

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-neutral-200 pt-6 text-xs text-foreground/70 dark:border-white/10 sm:text-sm">
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded bg-neutral-400 dark:bg-neutral-600" />
          ห้องว่าง
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded bg-brand" />
          มีผู้เข้าพัก
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded bg-[#d96a5c]" />
          ต้องติดตาม / ค้างชำระ
        </span>
      </div>
    </div>
  );
}
