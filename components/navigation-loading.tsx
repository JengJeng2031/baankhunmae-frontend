"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

const StartNavLoading = createContext<(() => void) | null>(null);

/** Call right before `router.push` / `router.replace` so loading shows for programmatic navigations. */
export function useStartNavigationLoading(): () => void {
  const fn = useContext(StartNavLoading);
  return fn ?? (() => {});
}

export function NavigationLoadingProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(false);
  }, [pathname]);

  useEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => setActive(false), 12_000);
    return () => window.clearTimeout(t);
  }, [active]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const el = (e.target as HTMLElement | null)?.closest("a[href]");
      if (!el || !(el instanceof HTMLAnchorElement)) return;
      if (el.target === "_blank" || el.download) return;
      const href = el.getAttribute("href");
      if (!href || href === "#" || href.startsWith("#")) return;
      let url: URL;
      try {
        url = new URL(el.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      const same =
        url.pathname === window.location.pathname &&
        url.search === window.location.search;
      if (same) return;
      setActive(true);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, []);

  const start = useCallback(() => setActive(true), []);

  return (
    <StartNavLoading.Provider value={start}>
      {active ? (
        <>
          <div
            className="pointer-events-none fixed inset-x-0 top-0 z-[9998] h-1 overflow-hidden bg-brand/20"
            aria-hidden
          >
            <div className="nav-loading-shimmer h-full w-2/5 bg-brand" />
          </div>
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="pointer-events-none fixed bottom-6 left-1/2 z-[9998] flex -translate-x-1/2 items-center gap-2 rounded-full border border-brand/25 bg-background/95 px-4 py-2 text-sm font-medium text-foreground shadow-lg backdrop-blur-sm"
          >
            <span
              className="inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-brand border-t-transparent"
              aria-hidden
            />
            กำลังโหลด…
          </div>
        </>
      ) : null}
      {children}
    </StartNavLoading.Provider>
  );
}
