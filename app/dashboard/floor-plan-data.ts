/** Match API / Prisma `RoomStatus` */
export type RoomStatus = "vacant" | "occupied" | "occupied_warn";

export type RentCycle = "daily" | "monthly";

export type FloorRoom = {
  id: string;
  label: string;
  status: RoomStatus;
  rentCycle: RentCycle;
  priceBaht: number;
};

export type FloorSection = {
  building: {
    id: string;
    code: string;
    name: string;
  };
  rooms: FloorRoom[];
};
