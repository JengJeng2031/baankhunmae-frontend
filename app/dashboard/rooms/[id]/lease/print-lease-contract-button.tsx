"use client";

import { swalAlert } from "@/lib/swal";

export function PrintLeaseContractButton() {
  return (
    <button
      type="button"
      onClick={() =>
        void swalAlert(
          "ระบบจะสร้างไฟล์ PDF จากข้อมูลห้องและผู้เช่าเมื่อฟีเจอร์พร้อมใช้งาน",
          "info",
          "พิมพ์สัญญาเช่า",
        )
      }
      className="shrink-0 rounded-lg bg-sky-900 px-4 py-2.5 text-sm font-bold text-white shadow-md ring-1 ring-sky-950/30 transition-colors hover:bg-sky-950 hover:ring-sky-950/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-950 dark:hover:bg-[#0c2d48]"
    >
      พิมพ์สัญญาเช่า
    </button>
  );
}
