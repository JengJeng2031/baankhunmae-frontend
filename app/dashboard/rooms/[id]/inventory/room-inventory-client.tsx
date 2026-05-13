"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";
import { swalAlert, swalConfirm } from "@/lib/swal";

export type InventoryRow = {
  id: string;
  name: string;
  quantity: number;
  note: string | null;
};

export function RoomInventoryClient({
  roomId,
  initialItems,
}: {
  roomId: string;
  initialItems: InventoryRow[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const q = parseInt(quantity, 10);
    if (!name.trim()) {
      void swalAlert("กรุณาใส่ชื่อทรัพย์สิน", "warning");
      return;
    }
    if (Number.isNaN(q) || q < 1) {
      void swalAlert("จำนวนต้องเป็นตัวเลขเต็มไม่น้อยกว่า 1", "warning");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/inventory`,
        {
          method: "POST",
          headers: {
            ...clientAuthHeaders(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            quantity: q,
            note: note.trim() || undefined,
          }),
        },
      );
      if (!res.ok) {
        const b = await res.json().catch(() => null);
        void swalAlert(
          typeof b?.message === "string"
            ? b.message
            : `เพิ่มไม่สำเร็จ (${res.status})`,
          "error",
        );
        return;
      }
      const row = (await res.json()) as InventoryRow;
      setItems((prev) => [...prev, row]);
      setName("");
      setQuantity("1");
      setNote("");
      router.refresh();
    } finally {
      setAdding(false);
    }
  }

  async function removeItem(id: string) {
    const ok = await swalConfirm("รายการนี้จะถูกลบถาวรจากห้องนี้", "ลบรายการ?");
    if (!ok) return;
    setBusyId(id);
    try {
      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/inventory/${encodeURIComponent(id)}`,
        { method: "DELETE", headers: { ...clientAuthHeaders() } },
      );
      if (!res.ok) {
        void swalAlert(`ลบไม่สำเร็จ (${res.status})`, "error");
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== id));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mt-6 space-y-8">
      <section className="rounded-2xl border-2 border-emerald-500/25 bg-gradient-to-br from-white to-emerald-50/40 p-5 shadow-lg dark:border-emerald-500/35 dark:from-neutral-950 dark:to-emerald-950/20">
        <h2 className="text-base font-bold text-foreground">
          เพิ่มรายการทรัพย์สิน
        </h2>
        <p className="mt-1 text-sm text-foreground/65">
          เช่น เตียง ตู้เย็น ทีวี โต๊ะ — ใช้สำหรับตรวจสอบเมื่อเข้า–ออกห้อง
        </p>
        <form
          onSubmit={addItem}
          className="mt-4 grid gap-3 text-left sm:grid-cols-2"
        >
          <label className="block sm:col-span-2">
            <span className="text-xs font-medium text-foreground/55">
              ชื่อรายการ
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-white/15 dark:bg-neutral-900"
              placeholder="เช่น ตู้เย็น 2 ประตู"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-foreground/55">
              จำนวน
            </span>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-white/15 dark:bg-neutral-900"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-medium text-foreground/55">
              หมายเหตุ (ถ้ามี)
            </span>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-white/15 dark:bg-neutral-900"
              placeholder="สภาพ / ยี่ห้อ / รุ่น"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={adding}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {adding ? "กำลังเพิ่ม…" : "เพิ่มรายการ"}
            </button>
          </div>
        </form>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-foreground/80">
          รายการทรัพย์สิน ({items.length})
        </h2>
        {items.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-foreground/55 dark:border-white/20">
            ยังไม่มีรายการ — เพิ่มจากฟอร์มด้านบน
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {items.map((it) => (
              <li
                key={it.id}
                className="rounded-2xl border-2 border-neutral-200 bg-gradient-to-br from-white to-neutral-50 p-4 shadow-md dark:border-white/10 dark:from-neutral-950 dark:to-neutral-900/80"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-foreground">{it.name}</p>
                    <p className="mt-1 text-sm text-foreground/60">
                      จำนวน{" "}
                      <span className="font-semibold text-foreground">
                        {it.quantity}
                      </span>
                    </p>
                    {it.note ? (
                      <p className="mt-2 text-xs leading-relaxed text-foreground/55">
                        {it.note}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    disabled={busyId === it.id}
                    onClick={() => removeItem(it.id)}
                    className="shrink-0 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/40 dark:hover:bg-red-500/10"
                  >
                    {busyId === it.id ? "…" : "ลบ"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
