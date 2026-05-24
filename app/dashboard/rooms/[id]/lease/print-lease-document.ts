/** คัดลอกเอกสารไปที่ body แล้วพิมพ์ — หลีกเลี่ยง visibility/fixed ของ modal ที่ Safari มักพิมพ์เป็นหน้าว่าง */

const PRINT_HOST_ID = "lease-print-host";

function removePrintHost(): void {
  document.getElementById(PRINT_HOST_ID)?.remove();
}

function waitNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

export async function printLeaseDocument(source: HTMLElement): Promise<void> {
  removePrintHost();

  const host = document.createElement("div");
  host.id = PRINT_HOST_ID;
  host.className = "lease-print-host";

  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  host.appendChild(clone);
  document.body.appendChild(host);
  document.body.classList.add("lease-print-mode");

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove("lease-print-mode");
    removePrintHost();
    window.removeEventListener("afterprint", cleanup);
    window.clearTimeout(fallbackTimer);
  };

  window.addEventListener("afterprint", cleanup);
  const fallbackTimer = window.setTimeout(cleanup, 60_000);

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    await waitNextFrame();
    window.print();
  } catch {
    cleanup();
    throw new Error("เปิดหน้าต่างพิมพ์ไม่สำเร็จ");
  }
}
