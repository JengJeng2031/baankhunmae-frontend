/** แปลงรูปใน DOM เป็น data URL ก่อนจับภาพ PDF — Safari มักไม่โหลด path สัมพัทธ์ใน html-to-image */

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("read image failed"));
    reader.readAsDataURL(blob);
  });
}

export async function inlineImagesForCapture(
  root: HTMLElement,
): Promise<() => void> {
  const imgs = Array.from(root.querySelectorAll("img"));
  const restores: Array<() => void> = [];

  await Promise.all(
    imgs.map(async (img) => {
      const originalSrc = img.getAttribute("src") ?? "";
      const url = img.currentSrc || img.src;
      if (!url || url.startsWith("data:")) return;

      const absolute = new URL(url, window.location.origin).href;

      try {
        const res = await fetch(absolute, {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const dataUrl = await blobToDataUrl(await res.blob());
        restores.push(() => {
          img.src = originalSrc;
          img.removeAttribute("srcset");
        });
        img.removeAttribute("srcset");
        img.src = dataUrl;
      } catch {
        if (img.src !== absolute) {
          restores.push(() => {
            img.src = originalSrc;
          });
          img.src = absolute;
        }
      }
    }),
  );

  return () => {
    for (const restore of restores) restore();
  };
}
