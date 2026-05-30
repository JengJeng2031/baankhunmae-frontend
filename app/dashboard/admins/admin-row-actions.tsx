"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";
import { swalAlert, swalConfirm, swalToast } from "@/lib/swal";

type Props = {
  adminId: string;
  displayName: string;
  isSelf: boolean;
};

export function AdminRowActions({ adminId, displayName, isSelf }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (isSelf) {
      void swalAlert("ไม่สามารถลบบัญชีที่กำลังล็อกอินอยู่", "warning");
      return;
    }
    const ok = await swalConfirm(
      `ลบบัญชี "${displayName}" ถาวร — ไม่สามารถกู้คืนได้`,
      "ลบผู้ดูแล?",
    );
    if (!ok) return;

    setBusy(true);
    try {
      const res = await fetch(
        `${getClientBackendUrl()}/admins/${encodeURIComponent(adminId)}`,
        { method: "DELETE", headers: { ...clientAuthHeaders() } },
      );
      const body = (await res.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      if (!res.ok) {
        const msg =
          typeof body?.message === "string"
            ? body.message
            : Array.isArray(body?.message)
              ? body.message.join(" ")
              : `ลบไม่สำเร็จ (${res.status})`;
        void swalAlert(msg, "error");
        return;
      }
      swalToast("ลบผู้ดูแลแล้ว", "success");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Link
        href={`/dashboard/admins/${encodeURIComponent(adminId)}/edit`}
        className="rounded-md bg-neutral-200 px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
      >
        แก้ไข
      </Link>
      <button
        type="button"
        disabled={busy || isSelf}
        onClick={() => void onDelete()}
        title={isSelf ? "ไม่สามารถลบบัญชีของตัวเอง" : undefined}
        className="rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/30 dark:bg-neutral-950 dark:hover:bg-red-500/10"
      >
        {busy ? "…" : "ลบ"}
      </button>
    </div>
  );
}
