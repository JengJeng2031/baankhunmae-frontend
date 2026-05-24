"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@/components/font-awesome-icon";
import { swalAlert } from "@/lib/swal";
import { exportLeasePdf } from "./export-lease-pdf";
import { printLeaseDocument } from "./print-lease-document";

type Props = {
  open: boolean;
  title: string;
  fileName: string;
  onClose: () => void;
  children: ReactNode;
};

/** ตัวอย่าง / พิมพ์ / ดาวน์โหลด PDF — ใช้ร่วมกับสัญญาเช่า ใบแจ้งหนี้ ใบเสร็จ */
export function DocumentPreviewModal({
  open,
  title,
  fileName,
  onClose,
  children,
}: Props) {
  const docRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const handlePrint = useCallback(() => {
    const el = docRef.current;
    if (!el) return;
    void printLeaseDocument(el).catch((err) => {
      const msg = err instanceof Error ? err.message : "พิมพ์ไม่สำเร็จ";
      void swalAlert(msg, "error");
    });
  }, []);

  const handleDownload = useCallback(async () => {
    const el = docRef.current;
    if (!el) return;
    setDownloading(true);
    try {
      await exportLeasePdf(el, fileName);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "สร้าง PDF ไม่สำเร็จ";
      void swalAlert(msg, "error");
    } finally {
      setDownloading(false);
    }
  }, [fileName]);

  if (!open || !portalReady) return null;

  return createPortal(
    <div
      className="lease-preview-overlay fixed inset-0 z-[10000] flex flex-col bg-neutral-800/90"
      role="dialog"
      aria-modal="true"
      aria-labelledby="document-preview-title"
    >
      <header className="no-print flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-neutral-900 px-4 py-3 text-white">
        <h2 id="document-preview-title" className="text-sm font-semibold sm:text-base">
          {title}
        </h2>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20 disabled:opacity-50"
          >
            <FontAwesomeIcon icon="fa-download" className="text-xs" />
            {downloading ? "กำลังสร้างไฟล์…" : "ดาวน์โหลด"}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-brand-foreground hover:bg-brand-hover"
          >
            <FontAwesomeIcon icon="fa-print" className="text-xs" />
            พิมพ์
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-3 py-2 text-sm font-semibold hover:bg-white/10"
          >
            <FontAwesomeIcon icon="fa-xmark" className="text-xs" />
            ปิด
          </button>
        </div>
      </header>

      <div className="lease-preview-scroll min-h-0 flex-1 overflow-auto p-4 sm:p-8">
        <div ref={docRef} id="lease-print-root" className="lease-print-root mx-auto">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
