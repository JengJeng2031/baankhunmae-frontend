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

export function RoomFollowUpToggle({ roomId, status, hasActiveRentals }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const isWarn = status === "occupied_warn";

  if (!hasActiveRentals) {
    return null;
  }

  async function toggle() {
    setBusy(true);
    try {
      const nextStatus: RoomStatus = isWarn ? "occupied" : "occupied_warn";
      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...clientAuthHeaders(),
          },
          body: JSON.stringify({ status: nextStatus }),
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
    } catch (err) {
      void swalAlert(
        err instanceof Error ? err.message : "บันทึกไม่สำเร็จ",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void toggle()}
      className={
        isWarn
          ? "mt-3 inline-flex items-center justify-center rounded-lg border border-[#d96a5c]/50 bg-[#d96a5c]/10 px-4 py-2 text-sm font-semibold text-[#b84a3d] hover:bg-[#d96a5c]/20 disabled:opacity-50 dark:text-[#e8a59c]"
          : "mt-3 inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-foreground hover:bg-neutral-50 disabled:opacity-50 dark:border-white/15 dark:bg-neutral-900 dark:hover:bg-neutral-800"
      }
    >
      {busy
        ? "กำลังบันทึก…"
        : isWarn
          ? "ยกเลิกสถานะต้องติดตาม"
          : "ตั้งเป็นต้องติดตาม"}
    </button>
  );
}
