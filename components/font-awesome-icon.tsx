"use client";

import { useEffect, useState } from "react";

type Props = {
  /** ชื่อ icon หลัง fa-solid เช่น fa-file-pdf */
  icon: string;
  className?: string;
};

/**
 * หลีกเลี่ยง hydration mismatch — Font Awesome Kit แปลง <i> เป็น <svg> หลังโหลด
 * จึง render placeholder บน server แล้วค่อยใส่ <i> หลัง mount
 */
export function FontAwesomeIcon({ icon, className = "" }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <span
        className={`inline-block h-[1em] w-[1em] shrink-0 align-middle ${className}`}
        aria-hidden
      />
    );
  }

  return <i className={`fa-solid ${icon} ${className}`.trim()} aria-hidden />;
}
