"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@/components/font-awesome-icon";

export type DashboardBackLinkProps = {
  href: string;
  /** ข้อความหลักบนปุ่ม */
  label?: string;
  /** บรรทัดรอง — บอกว่ากลับไปที่ไหน */
  destinationHint?: string;
  className?: string;
};

/**
 * ปุ่มกลับสำหรับแดชบอร์ด — คลิกง่าย มีไอคอน + คำอธิบายปลายทาง รองรับโฟกัสและโหมดมืด
 */
export function DashboardBackLink({
  href,
  label = "กลับ",
  destinationHint,
  className = "",
}: DashboardBackLinkProps) {
  const ariaLabel = destinationHint ? `${label} — ${destinationHint}` : label;

  return (
    <Link
      href={href}
      prefetch
      aria-label={ariaLabel}
      className={[
        "group inline-flex max-w-full items-center gap-3 rounded-xl border border-shell-border bg-background/90 px-3 py-2.5 shadow-sm backdrop-blur-sm",
        "transition-all duration-200",
        "hover:-translate-y-px hover:border-brand/40 hover:bg-shell-hover hover:shadow-md",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        "dark:border-white/12 dark:bg-white/[0.04] dark:hover:border-brand/45 dark:hover:bg-white/[0.07]",
        className,
      ].join(" ")}
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand transition-[transform,background-color] duration-200 group-hover:-translate-x-0.5 group-hover:bg-brand/25 dark:bg-brand/20 dark:group-hover:bg-brand/30"
        aria-hidden
      >
        <FontAwesomeIcon icon="fa-arrow-left" className="text-[0.85rem]" />
      </span>
      <span className="min-w-0 text-left">
        <span className="block text-sm font-semibold leading-tight text-foreground">
          {label}
        </span>
        {destinationHint ? (
          <span className="mt-0.5 block truncate text-xs leading-snug text-foreground/55">
            {destinationHint}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
