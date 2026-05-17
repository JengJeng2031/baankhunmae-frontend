import Link from "next/link";

type Props = {
  basePath: string;
  page: number;
  totalPages: number;
  total: number;
};

function pageHref(basePath: string, page: number) {
  const sep = basePath.includes("?") ? "&" : "?";
  return `${basePath}${sep}page=${page}`;
}

export function PaginationBar({ basePath, page, totalPages, total }: Props) {
  if (totalPages <= 1) {
    return (
      <p className="text-center text-xs text-foreground/50">
        ทั้งหมด {total.toLocaleString("th-TH")} รายการ
      </p>
    );
  }

  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  const btn =
    "inline-flex min-w-[2.25rem] items-center justify-center rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors";
  const idle =
    "border-neutral-200 bg-white text-foreground hover:bg-neutral-50 dark:border-white/15 dark:bg-neutral-950 dark:hover:bg-white/10";
  const active =
    "border-brand bg-brand text-brand-foreground dark:border-brand dark:bg-brand";

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <p className="text-xs text-foreground/50">
        หน้า {page} / {totalPages} · ทั้งหมด {total.toLocaleString("th-TH")} รายการ
      </p>
      <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="เปลี่ยนหน้า">
        {page > 1 ? (
          <Link href={pageHref(basePath, page - 1)} className={`${btn} ${idle}`}>
            ก่อนหน้า
          </Link>
        ) : (
          <span className={`${btn} ${idle} pointer-events-none opacity-40`}>
            ก่อนหน้า
          </span>
        )}
        {start > 1 ? (
          <>
            <Link href={pageHref(basePath, 1)} className={`${btn} ${idle}`}>
              1
            </Link>
            {start > 2 ? (
              <span className="px-1 text-foreground/40">…</span>
            ) : null}
          </>
        ) : null}
        {pages.map((p) => (
          <Link
            key={p}
            href={pageHref(basePath, p)}
            className={`${btn} ${p === page ? active : idle}`}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </Link>
        ))}
        {end < totalPages ? (
          <>
            {end < totalPages - 1 ? (
              <span className="px-1 text-foreground/40">…</span>
            ) : null}
            <Link href={pageHref(basePath, totalPages)} className={`${btn} ${idle}`}>
              {totalPages}
            </Link>
          </>
        ) : null}
        {page < totalPages ? (
          <Link href={pageHref(basePath, page + 1)} className={`${btn} ${idle}`}>
            ถัดไป
          </Link>
        ) : (
          <span className={`${btn} ${idle} pointer-events-none opacity-40`}>
            ถัดไป
          </span>
        )}
      </nav>
    </div>
  );
}
