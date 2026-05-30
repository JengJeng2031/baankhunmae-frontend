/** แบ่งเนื้อหาสัญญาเป็นหน้า A4 — วัดความสูงสะสมบนหน้าปัจจุบัน */

const MM_TO_PX = 96 / 25.4;

function mmToPx(mm: number): number {
  return mm * MM_TO_PX;
}

export function getLeasePageContentHeightPx(): number {
  return mmToPx(297 - 28);
}

function createMeasureHost(): {
  content: HTMLDivElement;
  cleanup: () => void;
} {
  const host = document.createElement("div");
  host.className = "lease-print-document lease-measure-host";
  host.setAttribute("aria-hidden", "true");
  host.style.cssText =
    "position:fixed;left:-10000px;top:0;visibility:hidden;width:210mm;box-sizing:border-box;padding:14mm 16mm;";
  const content = document.createElement("div");
  content.className = "lease-print-page-inner";
  host.appendChild(content);
  document.body.appendChild(host);
  return { content, cleanup: () => host.remove() };
}

function createPage(): { page: HTMLDivElement; content: HTMLDivElement } {
  const page = document.createElement("div");
  page.className = "lease-print-page";
  const inner = document.createElement("div");
  inner.className = "lease-print-page-inner";
  page.appendChild(inner);
  return { page, content: inner };
}

function syncMeasureFromPage(
  measure: HTMLDivElement,
  pageContent: HTMLDivElement,
): void {
  measure.innerHTML = "";
  for (const child of Array.from(pageContent.children)) {
    measure.appendChild(child.cloneNode(true));
  }
}

function fitsOnPage(
  pageContent: HTMLDivElement,
  measure: HTMLDivElement,
  maxH: number,
  addition: Node,
): boolean {
  syncMeasureFromPage(measure, pageContent);
  measure.appendChild(addition.cloneNode(true));
  return measure.scrollHeight <= maxH + 1;
}

function clauseTitle(
  n: string,
  title: string,
  continued: boolean,
): HTMLParagraphElement {
  const p = document.createElement("p");
  p.className = "lease-clause-title";
  p.textContent = continued
    ? `ข้อ ${n}. ${title} (ต่อ)`
    : `ข้อ ${n}. ${title}`;
  return p;
}

function newClauseSection(
  n: string,
  title: string,
  continued: boolean,
): { section: HTMLElement; body: HTMLDivElement } {
  const section = document.createElement("section");
  section.className = "lease-clause";
  section.dataset.clauseN = n;
  section.dataset.clauseTitle = title;
  section.appendChild(clauseTitle(n, title, continued));
  const body = document.createElement("div");
  body.className = "lease-clause-body";
  section.appendChild(body);
  return { section, body };
}

function distributeAtomic(
  block: HTMLElement,
  measure: HTMLDivElement,
  maxH: number,
  getPage: () => HTMLDivElement,
  newPage: () => void,
): void {
  const node = block.cloneNode(true);
  if (fitsOnPage(getPage(), measure, maxH, node)) {
    getPage().appendChild(node);
    return;
  }
  if (getPage().childNodes.length > 0) newPage();
  getPage().appendChild(node);
}

function distributeClause(
  clause: HTMLElement,
  measure: HTMLDivElement,
  maxH: number,
  getPage: () => HTMLDivElement,
  newPage: () => void,
): void {
  const n = clause.dataset.clauseN ?? "";
  const title = clause.dataset.clauseTitle ?? "";
  const srcBody = clause.querySelector(".lease-clause-body");
  if (!srcBody) {
    distributeAtomic(clause, measure, maxH, getPage, newPage);
    return;
  }

  const whole = clause.cloneNode(true);
  if (fitsOnPage(getPage(), measure, maxH, whole)) {
    getPage().appendChild(whole);
    return;
  }

  let continued = false;
  let hasBodyOnPage = false;
  let { section, body } = newClauseSection(n, title, continued);
  getPage().appendChild(section);

  for (const node of Array.from(srcBody.childNodes)) {
    const piece = node.cloneNode(true);
    body.appendChild(piece);

    if (!fitsOnPage(getPage(), measure, maxH, section)) {
      body.removeChild(piece);

      if (body.childNodes.length === 0) {
        getPage().removeChild(section);
      }

      /* (ต่อ) เฉพาะเมื่อมีเนื้อหาข้อนี้บนหน้าก่อนแล้ว — ไม่ใช่เมื่อย้ายทั้งข้อไปหน้าใหม่ */
      continued = hasBodyOnPage || body.childNodes.length > 0;
      if (getPage().childNodes.length > 0) newPage();
      ({ section, body } = newClauseSection(n, title, continued));
      getPage().appendChild(section);
      body.appendChild(piece);

      if (!fitsOnPage(getPage(), measure, maxH, section)) {
        body.removeChild(piece);
        if (body.childNodes.length === 0) {
          getPage().removeChild(section);
        }
        continued = hasBodyOnPage || body.childNodes.length > 0;
        newPage();
        ({ section, body } = newClauseSection(n, title, continued));
        getPage().appendChild(section);
        body.appendChild(piece);
      }

      if (body.childNodes.length > 0) {
        hasBodyOnPage = true;
      }
    } else {
      hasBodyOnPage = true;
    }
  }
}

export function paginateLeaseSource(
  source: HTMLElement,
  pagesHost: HTMLElement,
): void {
  const maxH = getLeasePageContentHeightPx();
  const { content: measure, cleanup } = createMeasureHost();

  pagesHost.innerHTML = "";
  let current = createPage();
  pagesHost.appendChild(current.page);

  const getPage = () => current.content;
  const newPage = () => {
    current = createPage();
    pagesHost.appendChild(current.page);
  };

  try {
    for (const block of Array.from(source.children) as HTMLElement[]) {
      if (block.classList.contains("lease-signatures")) {
        const sig = block.cloneNode(true);
        if (
          getPage().childNodes.length > 0 &&
          !fitsOnPage(getPage(), measure, maxH, sig)
        ) {
          newPage();
        }
        getPage().appendChild(sig);
        continue;
      }
      if (block.classList.contains("lease-clause") && block.dataset.clauseN) {
        distributeClause(block, measure, maxH, getPage, newPage);
      } else {
        distributeAtomic(block, measure, maxH, getPage, newPage);
      }
    }
    rebalanceOverflowPages(pagesHost, measure, maxH);
  } finally {
    cleanup();
  }
}

/** ย้ายบล็อกท้ายหน้าที่ล้นไปหน้าถัดไป — กัน overflow:hidden เดิมตัดทิ้ง (เช่น ลายเซ็น) */
function rebalanceOverflowPages(
  pagesHost: HTMLElement,
  measure: HTMLDivElement,
  maxH: number,
): void {
  const inners = Array.from(
    pagesHost.querySelectorAll(".lease-print-page-inner"),
  ) as HTMLDivElement[];

  for (let i = 0; i < inners.length; i++) {
    const inner = inners[i]!;
    while (inner.scrollHeight > maxH + 2 && inner.lastChild) {
      let next = inners[i + 1];
      if (!next) {
        const { page, content } = createPage();
        pagesHost.appendChild(page);
        inners.push(content);
        next = content;
      }
      const moved = inner.lastChild!;
      inner.removeChild(moved);
      next.insertBefore(moved, next.firstChild);
    }
  }
}
