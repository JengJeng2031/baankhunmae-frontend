import Link from "next/link";
import { notFound } from "next/navigation";
import { showcaseRooms } from "../../rooms-data";

type Props = { params: Promise<{ id: string }> };

export default async function RoomDetailPage({ params }: Props) {
  const { id } = await params;
  const room = showcaseRooms.find((r) => r.id === id);
  if (!room) notFound();

  return (
    <div className="mx-auto max-w-lg text-center">
      <p className="text-sm text-foreground/60">Room #{room.id}</p>
      <h1 className="mt-2 text-2xl font-semibold text-foreground">{room.title}</h1>
      <p className="mt-2 text-brand font-medium">{room.areaSqm} m²</p>
      <p className="mt-4 text-sm italic text-foreground/80">{room.description}</p>
      <p className="mt-8 text-sm text-foreground/55">
        Booking flow can plug in here (calendar, payment, etc.).
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-block text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-hover"
      >
        ← Back to rooms
      </Link>
    </div>
  );
}
