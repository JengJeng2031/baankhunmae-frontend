/** Match API / Prisma `RoomStatus` */
export type RoomStatus = "vacant" | "occupied" | "occupied_warn";

export type FloorRoom = {
  id: string;
  label: string;
  status: RoomStatus;
};

export type FloorSection = {
  floor: number;
  rooms: FloorRoom[];
};
