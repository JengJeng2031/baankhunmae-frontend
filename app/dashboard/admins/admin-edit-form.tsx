"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useStartNavigationLoading } from "@/components/navigation-loading";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";
import { swalAlert, swalToast } from "@/lib/swal";

type Props = {
  adminId: string;
  initial: {
    displayName: string;
    email: string;
  };
};

export function AdminEditForm({ adminId, initial }: Props) {
  const router = useRouter();
  const startNav = useStartNavigationLoading();
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [email, setEmail] = useState(initial.email);
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const name = displayName.trim();
    const mail = email.trim().toLowerCase();
    if (!name) {
      void swalAlert("กรุณาระบุชื่อผู้ดูแล", "warning");
      return;
    }
    if (!mail) {
      void swalAlert("กรุณาระบุอีเมล", "warning");
      return;
    }
    if (password || passwordConfirm) {
      if (password.length < 8) {
        void swalAlert("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร", "warning");
        return;
      }
      if (password !== passwordConfirm) {
        void swalAlert("รหัสผ่านกับยืนยันรหัสผ่านไม่ตรงกัน", "warning");
        return;
      }
    }

    setBusy(true);
    try {
      const body: Record<string, string> = {
        displayName: name,
        email: mail,
      };
      if (password) body.password = password;

      const res = await fetch(
        `${getClientBackendUrl()}/admins/${encodeURIComponent(adminId)}`,
        {
          method: "PATCH",
          headers: {
            ...clientAuthHeaders(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
      );
      const parsed = (await res.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      if (!res.ok) {
        const msg =
          typeof parsed?.message === "string"
            ? parsed.message
            : Array.isArray(parsed?.message)
              ? parsed.message.join(" ")
              : `บันทึกไม่สำเร็จ (${res.status})`;
        void swalAlert(msg, "error");
        return;
      }
      swalToast("บันทึกแล้ว", "success");
      startNav();
      router.push("/dashboard/admins");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    "mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-foreground outline-none focus:border-brand dark:border-white/15 dark:bg-neutral-900";

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-lg space-y-5 text-left">
      <label className="block text-sm">
        <span className="font-medium text-foreground">
          ชื่อผู้ดูแล <span className="text-red-600">*</span>
        </span>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className={inputCls}
          autoComplete="name"
          required
          maxLength={120}
        />
      </label>
      <label className="block text-sm">
        <span className="font-medium text-foreground">
          อีเมล (ใช้ล็อกอิน) <span className="text-red-600">*</span>
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
          autoComplete="email"
          required
        />
      </label>
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
        <p className="text-xs font-medium text-foreground/70">
          เปลี่ยนรหัสผ่าน (ไม่บังคับ)
        </p>
        <p className="mt-1 text-xs text-foreground/50">
          เว้นว่างถ้าไม่ต้องการเปลี่ยนรหัสผ่าน
        </p>
        <label className="mt-3 block text-sm">
          <span className="font-medium text-foreground">รหัสผ่านใหม่</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            autoComplete="new-password"
            minLength={8}
          />
        </label>
        <label className="mt-3 block text-sm">
          <span className="font-medium text-foreground">ยืนยันรหัสผ่านใหม่</span>
          <input
            type="password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            className={inputCls}
            autoComplete="new-password"
            minLength={8}
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
        >
          {busy ? "กำลังบันทึก…" : "บันทึกการแก้ไข"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            startNav();
            router.push("/dashboard/admins");
          }}
          className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-neutral-50 disabled:opacity-50 dark:border-white/15 dark:bg-neutral-950 dark:hover:bg-white/10"
        >
          ยกเลิก
        </button>
      </div>
    </form>
  );
}
