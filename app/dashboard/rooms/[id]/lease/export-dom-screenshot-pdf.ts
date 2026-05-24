/**
 * สร้าง PDF จากภาพหน้าจอของ DOM (WYSIWYG) — ใช้ html-to-image + jsPDF
 * แทน html2pdf/html2canvas ที่มักเลื่อน layout ไม่ตรงตัวอย่าง
 */

import { inlineImagesForCapture } from "./inline-images-for-capture";

const MM_TO_PX = 96 / 25.4;
const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const A4_WIDTH_PX = Math.round(A4_WIDTH_MM * MM_TO_PX);
const A4_HEIGHT_PX = Math.round(A4_HEIGHT_MM * MM_TO_PX);

async function loadPdfLibs() {
  const [{ toPng }, { jsPDF }] = await Promise.all([
    import("html-to-image"),
    import("jspdf"),
  ]);
  return { toPng, jsPDF };
}

function pxToMm(px: number): number {
  return (px * 25.4) / 96;
}

async function waitForImages(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll("img"));
  if (!imgs.length) return;
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const onDone = () => resolve();
          img.addEventListener("load", onDone, { once: true });
          img.addEventListener("error", onDone, { once: true });
        }),
    ),
  );
}

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return;
  await document.fonts.ready;
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

async function capturePng(
  element: HTMLElement,
  toPng: typeof import("html-to-image").toPng,
): Promise<{ dataUrl: string; widthPx: number; heightPx: number }> {
  const widthPx = element.offsetWidth;
  const heightPx = Math.ceil(
    Math.max(element.scrollHeight, element.offsetHeight),
  );

  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    cacheBust: true,
    width: widthPx,
    height: heightPx,
    skipAutoScale: true,
    includeQueryParams: true,
  });

  return { dataUrl, widthPx, heightPx };
}

function saveImageAsPdf(
  jsPDF: typeof import("jspdf").jsPDF,
  dataUrl: string,
  widthPx: number,
  heightPx: number,
  fileName: string,
): void {
  const wMm = pxToMm(widthPx);
  const hMm = pxToMm(heightPx);
  const pdf = new jsPDF({
    unit: "mm",
    format: [wMm, hMm],
    orientation: wMm > hMm ? "landscape" : "portrait",
    compress: true,
  });
  pdf.addImage(dataUrl, "PNG", 0, 0, wMm, hMm, undefined, "FAST");
  pdf.save(fileName);
}

/** จับภาพ element เดียว → PDF หนึ่งไฟล์ (ความสูงตามเนื้อหา) */
export async function exportElementScreenshotPdf(
  element: HTMLElement,
  fileName: string,
): Promise<void> {
  const { toPng, jsPDF } = await loadPdfLibs();

  element.classList.add("pdf-screenshot-capture");
  const restoreImages = await inlineImagesForCapture(element);
  await waitForImages(element);
  await waitForFonts();
  await nextFrame();

  try {
    const { dataUrl, widthPx, heightPx } = await capturePng(element, toPng);
    saveImageAsPdf(jsPDF, dataUrl, widthPx, heightPx, fileName);
  } finally {
    restoreImages();
    element.classList.remove("pdf-screenshot-capture");
  }
}

async function captureA4PagePng(
  page: HTMLElement,
  toPng: typeof import("html-to-image").toPng,
): Promise<string> {
  return toPng(page, {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    cacheBust: true,
    width: A4_WIDTH_PX,
    height: A4_HEIGHT_PX,
    skipAutoScale: true,
    includeQueryParams: true,
  });
}

/** สัญญาเช่า — จับทีละ .lease-print-page รวมเป็นหลายหน้า A4 คงที่ 210×297 mm */
async function exportLeasePagesScreenshotPdf(
  pages: HTMLElement[],
  fileName: string,
): Promise<void> {
  const { toPng, jsPDF } = await loadPdfLibs();

  let pdf: InstanceType<typeof import("jspdf").jsPDF> | null = null;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i]!;
    page.classList.add("pdf-screenshot-capture");
    const restoreImages = await inlineImagesForCapture(page);
    await waitForImages(page);
    await waitForFonts();
    await nextFrame();

    try {
      const dataUrl = await captureA4PagePng(page, toPng);

      if (!pdf) {
        pdf = new jsPDF({
          unit: "mm",
          format: [A4_WIDTH_MM, A4_HEIGHT_MM],
          orientation: "portrait",
          compress: true,
        });
      } else {
        pdf.addPage([A4_WIDTH_MM, A4_HEIGHT_MM], "portrait");
      }
      pdf.addImage(
        dataUrl,
        "PNG",
        0,
        0,
        A4_WIDTH_MM,
        A4_HEIGHT_MM,
        undefined,
        "FAST",
      );
    } finally {
      restoreImages();
      page.classList.remove("pdf-screenshot-capture");
    }
  }

  if (!pdf) {
    throw new Error("ไม่พบหน้าสัญญาสำหรับสร้าง PDF");
  }
  pdf.save(fileName);
}

export async function exportDomScreenshotPdf(
  root: HTMLElement,
  fileName: string,
): Promise<void> {
  const scrollHost = root.parentElement;
  const savedScroll = scrollHost?.scrollTop ?? 0;
  if (scrollHost) {
    scrollHost.scrollTop = 0;
  }

  try {
    await exportDomScreenshotPdfInner(root, fileName);
  } finally {
    if (scrollHost) {
      scrollHost.scrollTop = savedScroll;
    }
  }
}

async function exportDomScreenshotPdfInner(
  root: HTMLElement,
  fileName: string,
): Promise<void> {
  const billing = root.querySelector(
    ".billing-print-document",
  ) as HTMLElement | null;
  if (billing) {
    await exportElementScreenshotPdf(billing, fileName);
    return;
  }

  const leasePages = root.querySelectorAll(
    ".lease-print-pages .lease-print-page",
  );
  if (leasePages.length > 0) {
    await exportLeasePagesScreenshotPdf(
      Array.from(leasePages) as HTMLElement[],
      fileName,
    );
    return;
  }

  const leaseDoc = root.querySelector(
    ".lease-print-document",
  ) as HTMLElement | null;
  if (leaseDoc) {
    await exportElementScreenshotPdf(leaseDoc, fileName);
    return;
  }

  await exportElementScreenshotPdf(root, fileName);
}
