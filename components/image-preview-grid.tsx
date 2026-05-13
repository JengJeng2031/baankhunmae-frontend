"use client";

import { useCallback, useEffect, useState } from "react";

export type ImagePreviewItem = {
  id: string;
  src: string;
  alt: string;
};

type Props = {
  items: ImagePreviewItem[];
};

export function ImagePreviewGrid({ items }: Props) {
  const [open, setOpen] = useState<ImagePreviewItem | null>(null);

  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOpen(item)}
            className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 text-left outline-none transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 dark:border-white/10 dark:bg-white/[0.03] dark:focus-visible:ring-offset-neutral-950"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.src}
              alt={item.alt}
              className="pointer-events-none h-36 w-full object-contain object-center"
            />
          </button>
        ))}
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={open.alt}
          onClick={close}
        >
          <button
            type="button"
            className="absolute right-4 top-4 z-[1] rounded-lg bg-white/95 px-3 py-1.5 text-sm font-medium text-neutral-900 shadow-sm hover:bg-white dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            onClick={close}
          >
            ปิด
          </button>
          <div
            className="relative max-h-[min(90vh,calc(100vh-6rem))] max-w-[min(100%,90vw)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={open.src}
              alt={open.alt}
              className="max-h-[min(85vh,calc(100vh-8rem))] w-auto max-w-full rounded-lg object-contain shadow-lg"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
