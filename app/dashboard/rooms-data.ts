export type RoomShowcase = {
  id: string;
  title: string;
  areaSqm: number;
  description: string;
  imageSrc: string;
};

export const showcaseRooms: RoomShowcase[] = [
  {
    id: "1",
    title: "Apartment - Ground Floor",
    areaSqm: 44,
    description:
      "This apartment features a electric kettle, sofa and private entrance.",
    imageSrc: "https://picsum.photos/seed/baankhun-room1/640/420",
  },
  {
    id: "2",
    title: "Double Deluxe Room",
    areaSqm: 55,
    description:
      "In the room, designed by Space Copenhagen, every detail is considered for comfort and calm.",
    imageSrc: "https://picsum.photos/seed/baankhun-room2/640/420",
  },
  {
    id: "3",
    title: "Apartment with Park View",
    areaSqm: 74,
    description:
      "This apartment has a dining area, private entrance and kitchen.",
    imageSrc: "https://picsum.photos/seed/baankhun-room3/640/420",
  },
];
