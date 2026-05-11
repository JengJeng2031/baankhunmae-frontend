/** Shown in the main area while the next dashboard route loads (layout + shell stay). */
export default function DashboardLoading() {
  return (
    <div className="space-y-6 p-6">
      <div className="h-9 w-56 max-w-full animate-pulse rounded-md bg-brand/20" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-brand/10 bg-shell/80 dark:border-brand/15"
          />
        ))}
      </div>
      <p className="text-center text-sm text-foreground/60">กำลังโหลดหน้า…</p>
    </div>
  );
}
