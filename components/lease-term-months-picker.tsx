"use client";

import { useEffect, useId, useState } from "react";
import {
  clampLeaseTermMonths,
  isLeaseTermPreset,
  LEASE_TERM_MAX_MONTHS,
  LEASE_TERM_MIN_MONTHS,
  LEASE_TERM_PRESET_MONTHS,
} from "@/lib/lease-term";

type Props = {
  value: number;
  onChange: (months: number) => void;
  /** ชื่อกลุ่ม radio (ฟอร์มลงทะเบียน vs แก้ไข) */
  radioName?: string;
};

export function LeaseTermMonthsPicker({
  value,
  onChange,
  radioName = "leaseTermMonths",
}: Props) {
  const customInputId = useId();
  const [customMode, setCustomMode] = useState(() => !isLeaseTermPreset(value));
  const [customDraft, setCustomDraft] = useState(() => String(value));

  useEffect(() => {
    if (isLeaseTermPreset(value)) {
      setCustomMode(false);
    } else {
      setCustomMode(true);
      setCustomDraft(String(value));
    }
  }, [value]);

  function selectPreset(m: number) {
    setCustomMode(false);
    onChange(m);
  }

  function enableCustom() {
    setCustomMode(true);
    const n = clampLeaseTermMonths(Number(customDraft) || value);
    setCustomDraft(String(n));
    onChange(n);
  }

  function commitCustomDraft(raw: string) {
    setCustomDraft(raw);
    const n = clampLeaseTermMonths(Number(raw));
    if (Number.isFinite(Number(raw)) && Number(raw) >= LEASE_TERM_MIN_MONTHS) {
      onChange(n);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {LEASE_TERM_PRESET_MONTHS.map((m) => (
          <label
            key={m}
            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              !customMode && value === m
                ? "border-brand bg-brand/15 text-foreground dark:bg-brand/25"
                : "border-neutral-200 bg-white text-foreground/80 hover:border-brand/40 dark:border-white/15 dark:bg-neutral-900"
            }`}
          >
            <input
              type="radio"
              name={radioName}
              className="accent-brand"
              checked={!customMode && value === m}
              onChange={() => selectPreset(m)}
            />
            {m} เดือน
          </label>
        ))}
        <label
          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
            customMode
              ? "border-brand bg-brand/15 text-foreground dark:bg-brand/25"
              : "border-neutral-200 bg-white text-foreground/80 hover:border-brand/40 dark:border-white/15 dark:bg-neutral-900"
          }`}
        >
          <input
            type="radio"
            name={radioName}
            className="accent-brand"
            checked={customMode}
            onChange={enableCustom}
          />
          กำหนดเอง
        </label>
      </div>
      {customMode ? (
        <div className="max-w-xs">
          <label
            htmlFor={customInputId}
            className="block text-xs font-medium text-foreground/70"
          >
            จำนวนเดือน ({LEASE_TERM_MIN_MONTHS}–{LEASE_TERM_MAX_MONTHS})
          </label>
          <input
            id={customInputId}
            type="number"
            min={LEASE_TERM_MIN_MONTHS}
            max={LEASE_TERM_MAX_MONTHS}
            step={1}
            value={customDraft}
            onChange={(e) => commitCustomDraft(e.target.value)}
            onBlur={() => {
              const n = clampLeaseTermMonths(Number(customDraft));
              setCustomDraft(String(n));
              onChange(n);
            }}
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 tabular-nums text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
          />
        </div>
      ) : null}
    </div>
  );
}
