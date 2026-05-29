import Link from "next/link";

type EndedRental = {
  id: string;
  startedAt: string;
  endedAt: string | null;
  renter: { title: string; firstName: string; lastName: string };
};

export function RoomEndedRentals({
  roomId,
  rentals,
}: {
  roomId: string;
  rentals: EndedRental[];
}) {
  if (!rentals.length) return null;

  return (
    <section className="mt-10 w-full text-left">
      <h2 className="text-base font-semibold text-foreground">
        ประวัติผู้เข้าพัก (ปิดสัญญาแล้ว)
      </h2>
      <ul className="mt-3 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-950">
        {rentals.map((r) => {
          const name = `${r.renter.title}${r.renter.firstName} ${r.renter.lastName}`;
          const ended = r.endedAt
            ? new Date(r.endedAt).toLocaleDateString("th-TH", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "—";
          return (
            <li key={r.id}>
              <Link
                href={`/dashboard/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(r.id)}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm transition-colors hover:bg-neutral-50 dark:hover:bg-white/[0.04]"
              >
                <span className="font-medium text-foreground">{name}</span>
                <span className="text-foreground/55">สิ้นสุด {ended}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
