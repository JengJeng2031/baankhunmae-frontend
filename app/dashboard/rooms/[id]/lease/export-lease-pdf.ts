import { loadHtml2Pdf } from "./load-html2pdf";

function waitForImages(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll("img"));
  if (!imgs.length) return Promise.resolve();
  return Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        }),
    ),
  ).then(() => undefined);
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

const LEASE_CONTRACT_FONT = '14pt "TH Sarabun PSK"';

async function waitForLeaseFonts(): Promise<void> {
  if (!document.fonts?.load) return;
  await Promise.all([
    document.fonts.load(LEASE_CONTRACT_FONT),
    document.fonts.load(`bold ${LEASE_CONTRACT_FONT}`),
  ]);
  await document.fonts.ready;
}

/**
 * สร้าง PDF จาก DOM สัญญา — ใช้ element ที่แสดงใน modal (html2canvas ต้องเห็นเนื้อหาจริง)
 */
export async function exportLeasePdf(
  sourceRoot: HTMLElement,
  fileName: string,
): Promise<void> {
  const scrollHost = sourceRoot.parentElement;
  const savedScroll = scrollHost?.scrollTop ?? 0;
  if (scrollHost) {
    scrollHost.scrollTop = 0;
  }

  sourceRoot.classList.add("lease-pdf-export");

  try {
    await waitForImages(sourceRoot);
    await waitForLeaseFonts();
    await nextFrame();

    const html2pdf = await loadHtml2Pdf();
    await html2pdf()
      .set({
        margin: 0,
        filename: fileName,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: "#ffffff",
        },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: {
          mode: ["css"],
          before: ".lease-print-page + .lease-print-page",
        },
      })
      .from(sourceRoot)
      .save();
  } finally {
    sourceRoot.classList.remove("lease-pdf-export");
    if (scrollHost) {
      scrollHost.scrollTop = savedScroll;
    }
  }
}
