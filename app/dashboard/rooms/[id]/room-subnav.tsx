"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = { roomId: string };

export function RoomSubnav({ roomId }: Props) {
  const pathname = usePathname();
  const base = `/dashboard/rooms/${roomId}`;

  const onOverview =
    pathname === base ||
    (!pathname.startsWith(`${base}/lease`) &&
      !pathname.startsWith(`${base}/inventory`));

  const onLease = pathname.startsWith(`${base}/lease`);
  const onInventory = pathname.startsWith(`${base}/inventory`);

  const pill = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      active
        ? "bg-brand text-brand-foreground shadow-sm"
        : "bg-neutral-100 text-foreground/80 hover:bg-neutral-200 dark:bg-white/10 dark:text-foreground/90 dark:hover:bg-white/15"
    }`;

  return (
    <nav
      className="mt-5 flex gap-2 overflow-x-auto pb-1"
      aria-label="เมนูห้อง"
    >
      <Link href={base} className={pill(onOverview)}>
        ภาพรวมห้อง
      </Link>
      <Link href={`${base}/lease`} className={pill(onLease)}>
        สัญญาเช่า
      </Link>
      <Link href={`${base}/inventory`} className={pill(onInventory)}>
        ทรัพย์สินภายในห้อง
      </Link>
    </nav>
  );
}
