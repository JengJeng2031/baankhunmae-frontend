/** html2pdf factory — ใช้ bundle ที่รวม html2canvas/jspdf แล้ว (เหมาะกับ Next.js) */
export type Html2PdfWorker = {
  set: (options: Record<string, unknown>) => Html2PdfWorker;
  from: (element: HTMLElement) => Html2PdfWorker;
  save: () => Promise<void>;
};

export type Html2PdfFn = () => Html2PdfWorker;

function pickHtml2Pdf(mod: unknown): Html2PdfFn {
  const candidates = [
    mod,
    (mod as { default?: unknown })?.default,
    (mod as { default?: { default?: unknown } })?.default?.default,
    (mod as { html2pdf?: unknown })?.html2pdf,
  ];
  for (const c of candidates) {
    if (typeof c === "function") return c as Html2PdfFn;
  }
  throw new Error("html2pdf.js: export is not a function");
}

/** โหลดเฉพาะฝั่ง browser — อย่าเรียกจาก Server Component */
export async function loadHtml2Pdf(): Promise<Html2PdfFn> {
  const mod = await import(
    "html2pdf.js/dist/html2pdf.bundle.min.js"
  );
  return pickHtml2Pdf(mod);
}
