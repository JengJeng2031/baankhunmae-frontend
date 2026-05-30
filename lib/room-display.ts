/** เลขที่อยู่รวม (ทุกห้องใช้ 261) — แยกห้องด้วย (อาคารX/ห้องY) */
export const ROOM_ADDRESS_PREFIX = "261";

/** อาคาร 1 ห้อง 1–4 เป็นรายวัน — ไม่แสดง 261/n บนแผนผัง */
export const BUILDING1_DAILY_ROOM_COUNT = 4;

export type RoomBuildingRef = { id: string; code: string };

/** suffix 261/n สำหรับแสดงผล — เริ่ม /4 ที่ อาคาร1/ห้อง5 ถึง /19 ที่ อาคาร2/ห้อง10 */
export function roomDisplaySuffixFromLabel(
  buildingId: string,
  label: string,
): number | null {
  const roomNo = roomNumberInBuildingFromLabel(buildingId, label);
  if (roomNo == null) return null;
  if (buildingId === "b1") {
    if (roomNo <= BUILDING1_DAILY_ROOM_COUNT) return null;
    if (roomNo <= 10) return roomNo - 1;
  }
  if (buildingId === "b2" && roomNo >= 1 && roomNo <= 10) {
    return roomNo + 9;
  }
  return null;
}

export function buildingRoomNumberFromSuffix(
  buildingId: string,
  suffix: number,
): number | null {
  if (buildingId === "b1" && suffix >= 4 && suffix <= 9) return suffix + 1;
  if (buildingId === "b2" && suffix >= 10 && suffix <= 19) return suffix - 9;
  if (buildingId === "b1" && suffix >= 0 && suffix <= 3) return suffix + 1;
  return null;
}

export function roomLabelForBuildingRoom(
  buildingId: string,
  roomNoInBuilding: number,
): string | null {
  if (
    (buildingId === "b1" || buildingId === "b2") &&
    roomNoInBuilding >= 1 &&
    roomNoInBuilding <= 10
  ) {
    return String(roomNoInBuilding);
  }
  return null;
}

function legacyRoomNumberInBuilding(
  buildingId: string,
  label: string,
): number | null {
  const n = Number.parseInt(label.trim(), 10);
  if (!Number.isFinite(n)) return null;
  if (buildingId === "b1" && n >= 101 && n <= 110) return n - 100;
  if (buildingId === "b2" && n >= 201 && n <= 210) return n - 200;
  return null;
}

export function roomNumberInBuildingFromLabel(
  buildingId: string,
  label: string,
): number | null {
  const trimmed = label.trim();

  const legacy261 = new RegExp(`^${ROOM_ADDRESS_PREFIX}/(\\d+)$`).exec(trimmed);
  if (legacy261) {
    const suffix = Number.parseInt(legacy261[1]!, 10);
    return buildingRoomNumberFromSuffix(buildingId, suffix);
  }

  const n = Number.parseInt(trimmed, 10);
  if (Number.isFinite(n) && n >= 1 && n <= 10) {
    if (buildingId === "b1" || buildingId === "b2") return n;
  }

  return legacyRoomNumberInBuilding(buildingId, trimmed);
}

export const LEASE_ROOM_SUFFIX_MIN = 4;
export const LEASE_ROOM_SUFFIX_MAX = 19;

export function formatLeaseRoomNumber(suffix: number): string {
  return `${ROOM_ADDRESS_PREFIX}/${suffix}`;
}

export function formatAllLeaseRoomNumbers(): string {
  return Array.from(
    { length: LEASE_ROOM_SUFFIX_MAX - LEASE_ROOM_SUFFIX_MIN + 1 },
    (_, i) => formatLeaseRoomNumber(LEASE_ROOM_SUFFIX_MIN + i),
  ).join(", ");
}

export function leaseRoomSuffixFromLabel(
  buildingId: string,
  label: string,
): number | null {
  return roomDisplaySuffixFromLabel(buildingId, label);
}

export function formatLeaseRoomNumberForRoom(
  buildingId: string,
  label: string,
  building?: RoomBuildingRef,
): string {
  const suffix = leaseRoomSuffixFromLabel(buildingId, label);
  if (suffix != null) return formatLeaseRoomNumber(suffix);
  if (building) return formatRoomAddressDisplay(label, building);
  return label.trim();
}

/** ข้อความห้องบนสัญญา — เช่น `261/4 (อาคาร1/ห้อง5)` หรือ `261 (อาคาร1/ห้อง1)` */
export function formatLeaseRoomLabelForContract(
  buildingId: string,
  label: string,
  building: RoomBuildingRef,
): string {
  return formatRoomAddressDisplay(label, building);
}

/**
 * แผนผังและทั่วระบบ — รายวัน: `261 (อาคาร1/ห้อง1)`
 * รายเดือน: `261/4 (อาคาร1/ห้อง5)` … `261/19 (อาคาร2/ห้อง10)`
 */
export function formatRoomAddressDisplay(
  label: string,
  building: RoomBuildingRef,
): string {
  const code = building.code.trim() || "อาคาร";
  const roomNo = roomNumberInBuildingFromLabel(building.id, label);
  if (roomNo != null) {
    const suffix = roomDisplaySuffixFromLabel(building.id, label);
    if (suffix != null) {
      return `${formatLeaseRoomNumber(suffix)} (${code}/ห้อง${roomNo})`;
    }
    return `${ROOM_ADDRESS_PREFIX} (${code}/ห้อง${roomNo})`;
  }
  return code ? `${label.trim()} (${code})` : label.trim();
}
