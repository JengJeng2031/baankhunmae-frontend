"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStartNavigationLoading } from "@/components/navigation-loading";

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const startNavLoading = useStartNavigationLoading();

  function signOut() {
    document.cookie = "access_token=; Path=/; Max-Age=0; SameSite=Lax";
    startNavLoading();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-black/10 bg-brand px-4 dark:border-white/10 dark:bg-brand">
        <Link
          href="/dashboard"
          className="motion-emphasis min-w-0 shrink truncate text-xl font-semibold tracking-tight text-brand-foreground hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-foreground/50 focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
        >
          BAANKHUNMAE
        </Link>
        <button
          type="button"
          onClick={signOut}
          className="shrink-0 rounded-lg border border-brand-foreground/35 px-3 py-1.5 text-sm font-medium text-brand-foreground transition-colors hover:bg-black/10 dark:border-brand-foreground/40 dark:hover:bg-black/15"
        >
          ออกจากระบบ
        </button>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-56 shrink-0 flex-col border-r border-shell-border bg-shell dark:border-shell-border">
          <div className="border-b border-shell-border px-4 py-4 dark:border-shell-border">
            <p className="text-xl font-medium uppercase tracking-wide text-foreground/55 dark:text-foreground/50">
              เมนู
            </p>
          </div>
          <nav className="flex flex-col gap-0.5 p-2">
            <Link
              href="/dashboard"
              className="rounded-lg border-l-[3px] border-brand bg-brand/12 px-3 py-2.5 text-sm font-medium text-foreground dark:bg-brand/15 dark:text-[#dde6c8]"
            >
              แผนผังห้อง
            </Link>
          </nav>
        </aside>
        <main className="min-h-0 flex-1 overflow-auto p-6">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
