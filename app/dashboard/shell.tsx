"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();

  function signOut() {
    document.cookie = "access_token=; Path=/; Max-Age=0; SameSite=Lax";
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-end border-b border-brand/15 bg-white px-4 dark:border-brand/20 dark:bg-[#171916]">
        <button
          type="button"
          onClick={signOut}
          className="rounded-lg border border-brand/35 px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-brand/10 dark:border-brand/40 dark:text-[#b8c99a] dark:hover:bg-brand/15"
        >
          ออกจากระบบ
        </button>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-56 shrink-0 flex-col border-r border-brand/15 bg-white dark:border-brand/20 dark:bg-[#171916]">
          <div className="border-b border-brand/15 px-4 py-4 dark:border-brand/20">
            <p className="text-xl font-medium uppercase tracking-wide text-foreground/55">
              เมนู
            </p>
          </div>
          <nav className="flex flex-col gap-0.5 p-2">
            <Link
              href="/dashboard"
              className="rounded-lg border-l-[3px] border-brand bg-brand/12 px-3 py-2.5 text-sm font-medium text-foreground dark:bg-brand/18 dark:text-[#dde6c8]"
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
