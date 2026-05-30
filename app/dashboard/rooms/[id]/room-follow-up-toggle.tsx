"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { RoomStatus } from "../../floor-plan-data";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";
import { swalAlert } from "@/lib/swal";

type Props = {
  roomId: string;
  status: RoomStatus;
  hasActiveRentals: boolean;
};

export function RoomFollowUpToggle({
  roomId,
  status,
  hasActiveRentals,
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  if (!hasActiveRentals) {
    return (
      <p className="mt-2 text-xs text-foreground/50">
        ตั้งสถานะต้องติดตามได้เมื่อมีผู้เข้าพักในห้อง
      </p>
    );
  }

  async function setStatus(next: "occupied" | "occupied_warn") {
    setBusy(true);
    try {
      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...clientAuthHeaders(),
          },
          body: JSON.stringify({ status: next }),
        },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg =
          typeof body?.message === "string"
            ? body.message
            : `บันทึกไม่สำเร็จ (${res.status})`;
        void swalAlert(msg, "error");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (status === "occupied_warn") {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => setStatus("occupied")}
        className="mt-3 inline-flex items-center justify-center rounded-lg border border-[#d96a5c]/50 bg-[#d96a5c]/15 px-4 py-2 text-sm font-semibold text-[#b85a4e] hover:bg-[#d96a5c]/25 disabled:opacity-50 dark:text-[#e8a89e]"
      >
        {busy ? "กำลังบันทึก…" : "ยกเลิกติดตาม"}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={busy || status === "vacant"}
      onClick={() => setStatus("occupied_warn")}
      className="mt-3 inline-flex items-center justify-center rounded-lg border border-[#d96a5c]/50 bg-white px-4 py-2 text-sm font-semibold text-[#b85a4e] hover:bg-[#d96a5c]/10 disabled:opacity-50 dark:bg-neutral-950 dark:hover:bg-[#d96a5c]/15"
    >
      {busy ? "กำลังบันทึก…" : "ตั้งเป็นต้องติดตาม"}
    </button>
  );
}
