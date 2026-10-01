/** ระยะสัญญาเช่า (เดือน) — สอดคล้อง backend */
export const LEASE_TERM_PRESET_MONTHS = [1, 2, 3, 4, 5, 6, 12, 24] as const;

export const LEASE_TERM_MIN_MONTHS = 1;
export const LEASE_TERM_MAX_MONTHS = 120;

export function isLeaseTermPreset(
  months: number,
): months is (typeof LEASE_TERM_PRESET_MONTHS)[number] {
  return (LEASE_TERM_PRESET_MONTHS as readonly number[]).includes(months);
}

export function clampLeaseTermMonths(raw: number): number {
  const n = Math.round(raw);
  if (!Number.isFinite(n)) return 12;
  return Math.min(
    LEASE_TERM_MAX_MONTHS,
    Math.max(LEASE_TERM_MIN_MONTHS, n),
  );
}

/** ข้อความต่อสัญญาในส่วนเพิ่มเติม — รองรับระยะกำหนดเอง */
export function leaseRenewalPeriodLabels(leaseTermMonths: number): {
  extendOnce: string;
  eachRenewal: string;
  periodDetail: string;
} {
  const m = clampLeaseTermMonths(leaseTermMonths);
  if (m === 24) {
    return {
      extendOnce: "2 ปี",
      eachRenewal: "2 ปี",
      periodDetail: "24 เดือน",
    };
  }
  if (m === 12) {
    return {
      extendOnce: "1 ปี",
      eachRenewal: "1 ปี",
      periodDetail: "12 เดือน",
    };
  }
  if (m % 12 === 0 && m > 12) {
    const years = m / 12;
    return {
      extendOnce: `${years} ปี`,
      eachRenewal: `${years} ปี`,
      periodDetail: `${m} เดือน`,
    };
  }
  return {
    extendOnce: `${m} เดือน`,
    eachRenewal: `${m} เดือน`,
    periodDetail: `${m} เดือน`,
  };
}
