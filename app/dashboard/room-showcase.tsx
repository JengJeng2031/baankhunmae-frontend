import Link from "next/link";
import { RoomCard } from "./room-card";
import { showcaseRooms } from "./rooms-data";

export function RoomShowcase() {
  return (
    <section className="mt-10 rounded-2xl bg-neutral-100 px-6 py-12 sm:px-10 sm:py-14 dark:bg-white/[0.04]">
      <h2 className="mx-auto max-w-7xl text-center text-2xl font-semibold leading-snug tracking-tight text-foreground sm:text-[1.65rem]">
        Extraordinary rooms with elegant, yet a rustic atmosphere
      </h2>
      <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
        {showcaseRooms.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </div>
      <p className="mt-12 text-center text-sm text-foreground/55">
        Images from{" "}
        <Link
          href="https://www.freepik.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand underline decoration-brand/40 underline-offset-2 transition-colors hover:text-brand-hover"
        >
          Freepik
        </Link>
      </p>
    </section>
  );
}
