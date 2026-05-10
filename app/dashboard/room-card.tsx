import Image from "next/image";
import Link from "next/link";
import type { RoomShowcase } from "./rooms-data";

type Props = {
  room: RoomShowcase;
};

export function RoomCard({ room }: Props) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#171916] dark:ring-white/10">
      <div className="relative aspect-[640/420] w-full bg-brand-muted/40">
        <Image
          src={room.imageSrc}
          alt={room.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
          priority={room.id === "1"}
        />
      </div>
      <div className="flex flex-col items-center gap-3 px-6 py-7 text-center">
        <h2 className="text-lg font-bold leading-snug text-foreground">
          {room.title}
        </h2>
        <p className="text-base font-medium text-brand">{room.areaSqm} m²</p>
        <p className="max-w-sm text-sm italic leading-relaxed text-foreground/90">
          {room.description}
        </p>
        <Link
          href={`/dashboard/rooms/${room.id}`}
          className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-foreground underline decoration-foreground/50 underline-offset-4 transition-colors hover:text-brand hover:decoration-brand"
        >
          Book room
        </Link>
      </div>
    </article>
  );
}
