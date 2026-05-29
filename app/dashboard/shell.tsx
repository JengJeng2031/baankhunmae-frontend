"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStartNavigationLoading } from "@/components/navigation-loading";

function navItemClass(active: boolean) {
  return [
    "rounded-lg border-l-[3px] px-3 py-2.5 text-sm font-medium transition-colors",
    active
      ? "border-brand bg-brand/12 text-foreground dark:bg-brand/15 dark:text-[#dde6c8]"
      : "border-transparent text-foreground/80 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/[0.06]",
  ].join(" ");
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const startNavLoading = useStartNavigationLoading();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const floorActive =
    pathname === "/dashboard" || pathname === "/dashboard/";
  const overviewActive = pathname.startsWith("/dashboard/overview");
  const followUpActive = pathname.startsWith("/dashboard/follow-up");
  const expiringActive = pathname.startsWith("/dashboard/expiring");
  const auditActive = pathname.startsWith("/dashboard/audit");
  const adminsActive = pathname.startsWith("/dashboard/admins");

  useEffect(() => {
    if (!sidebarOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarOpen]);

  function signOut() {
    document.cookie = "access_token=; Path=/; Max-Age=0; SameSite=Lax";
    setSidebarOpen(false);
    startNavLoading();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-black/10 bg-brand px-4 dark:border-white/10 dark:bg-brand">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            aria-expanded={sidebarOpen}
            aria-controls="dashboard-sidebar"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-brand-foreground/35 text-brand-foreground transition-colors hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-foreground/60 lg:hidden dark:border-brand-foreground/40 dark:hover:bg-black/15"
          >
            <span className="sr-only">
              {sidebarOpen ? "ปิดเมนู" : "เปิดเมนู"}
            </span>
            {sidebarOpen ? (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            )}
          </button>
          <Link
            href="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="motion-emphasis min-w-0 shrink truncate text-xl font-semibold tracking-tight text-brand-foreground hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-foreground/50 focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
          >
            BAANKHUNMAE
          </Link>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="shrink-0 rounded-lg border border-brand-foreground/35 px-3 py-1.5 text-sm font-medium text-brand-foreground transition-colors hover:bg-black/10 dark:border-brand-foreground/40 dark:hover:bg-black/15"
        >
          ออกจากระบบ
        </button>
      </header>
      <div className="relative flex min-h-0 flex-1">
        {sidebarOpen ? (
          <button
            type="button"
            aria-label="ปิดเมนู"
            className="fixed inset-0 top-14 z-40 bg-black/45 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}
        <aside
          id="dashboard-sidebar"
          className={`fixed left-0 top-14 z-50 flex h-[calc(100dvh-3.5rem)] w-56 shrink-0 flex-col border-r border-shell-border bg-shell transition-transform duration-200 ease-out dark:border-shell-border lg:relative lg:top-auto lg:z-auto lg:h-auto lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="flex items-center justify-between border-b border-shell-border px-4 py-4 dark:border-shell-border">
            <p className="text-xl font-medium uppercase tracking-wide text-foreground/55 dark:text-foreground/50">
              เมนู
            </p>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-2 text-foreground/70 hover:bg-black/5 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden dark:hover:bg-white/10"
              aria-label="ปิดเมนู"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          <nav className="flex flex-col gap-0.5 p-2">
            <Link
              href="/dashboard"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(floorActive)}
            >
              แผนผังห้อง
            </Link>
            <Link
              href="/dashboard/overview"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(overviewActive)}
            >
              ภาพรวม
            </Link>
            <Link
              href="/dashboard/follow-up"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(followUpActive)}
            >
              ห้องต้องติดตาม
            </Link>
            <Link
              href="/dashboard/expiring"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(expiringActive)}
            >
              สัญญาใกล้หมดอายุ
            </Link>
            <Link
              href="/dashboard/audit"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(auditActive)}
            >
              ประวัติ / Audit
            </Link>
            <Link
              href="/dashboard/admins"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(adminsActive)}
            >
              จัดการผู้ดูแล
            </Link>
          </nav>
        </aside>
        <main className="min-h-0 flex-1 overflow-auto p-4 sm:p-6">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
