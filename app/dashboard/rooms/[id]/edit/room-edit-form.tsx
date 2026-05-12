"use client";

import { useState } from "react";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";

type Props = {
  roomId: string;
  initial: { rentCycle: "daily" | "monthly"; priceBaht: number };
};

export function RoomEditForm({ roomId, initial }: Props) {
  const [rentCycle, setRentCycle] = useState<Props["initial"]["rentCycle"]>(
    initial.rentCycle,
  );
  const [priceBaht, setPriceBaht] = useState<number>(initial.priceBaht);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setOk(false);
    try {
      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...clientAuthHeaders(),
          },
          body: JSON.stringify({ rentCycle, priceBaht }),
        },
      );
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      setOk(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4 text-left">
      <div>
        <label className="block text-sm font-semibold text-foreground">
          ประเภทค่าเช่า
        </label>
        <select
          className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
          value={rentCycle}
          onChange={(e) => setRentCycle(e.target.value as "daily" | "monthly")}
        >
          <option value="daily">รายวัน</option>
          <option value="monthly">รายเดือน</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-foreground">
          ราคา (บาท)
        </label>
        <input
          className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
          type="number"
          min={0}
          value={priceBaht}
          onChange={(e) => setPriceBaht(Number(e.target.value))}
        />
      </div>

      {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      {ok ? <p className="text-sm font-medium text-brand">บันทึกแล้ว</p> : null}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-60"
      >
        {saving ? "กำลังบันทึก..." : "บันทึก"}
      </button>
    </form>
  );
}

