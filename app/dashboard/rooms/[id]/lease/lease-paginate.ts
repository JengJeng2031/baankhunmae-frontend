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

/** เริ่มส่วนต่อของข้อ — ใส่ (ต่อ) เฉพาะเมื่อขึ้นหน้าใหม่จริง */
function beginClauseContinuation(
  n: string,
  title: string,
  hasBodyOnEarlierPage: boolean,
  getPage: () => HTMLDivElement,
  newPage: () => void,
): { section: HTMLElement; body: HTMLDivElement } {
  const pageBefore = getPage();
  if (pageBefore.childNodes.length > 0) {
    newPage();
  }
  const continued =
    hasBodyOnEarlierPage && getPage() !== pageBefore;
  return newClauseSection(n, title, continued);
}

/** รวมข้อเดียวกันที่อยู่หน้าเดียว (หลังดึงเนื้อหากลับ) — ตัดหัวข้อ (ต่อ) ซ้ำ */
function mergeDuplicateClauseSectionsOnPages(pagesHost: HTMLElement): void {
  for (const inner of pageInners(pagesHost)) {
    let i = 1;
    while (i < inner.childNodes.length) {
      const prev = inner.children[i - 1] as HTMLElement | undefined;
      const curr = inner.children[i] as HTMLElement | undefined;
      if (
        !prev?.classList.contains("lease-clause") ||
        !curr?.classList.contains("lease-clause") ||
        prev.dataset.clauseN !== curr.dataset.clauseN ||
        !prev.dataset.clauseN
      ) {
        i += 1;
        continue;
      }
      const prevBody = prev.querySelector(".lease-clause-body");
      const currBody = curr.querySelector(".lease-clause-body");
      if (prevBody && currBody) {
        while (currBody.firstChild) {
          prevBody.appendChild(currBody.firstChild);
        }
      }
      curr.remove();
    }
  }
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

  /* ข้อ A. — ถ้าหัวข้อ+ข้อ 1 ใส่ท้ายหน้าปัจจุบันไม่ได้ ค่อยขึ้นหน้าใหม่ */
  if (clause.classList.contains("lease-addendum")) {
    const firstChunk = srcBody.firstElementChild;
    if (firstChunk && getPage().childNodes.length > 0) {
      const probe = newClauseSection(n, title, false);
      probe.body.appendChild(firstChunk.cloneNode(true));
      if (!fitsOnPage(getPage(), measure, maxH, probe.section)) {
        newPage();
      }
    }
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

      const hadBodyOnPage =
        hasBodyOnPage || body.childNodes.length > 0;
      ({ section, body } = beginClauseContinuation(
        n,
        title,
        hadBodyOnPage,
        getPage,
        newPage,
      ));
      getPage().appendChild(section);
      body.appendChild(piece);

      if (!fitsOnPage(getPage(), measure, maxH, section)) {
        body.removeChild(piece);
        if (body.childNodes.length === 0) {
          getPage().removeChild(section);
        }
        ({ section, body } = beginClauseContinuation(
          n,
          title,
          hadBodyOnPage,
          getPage,
          newPage,
        ));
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
    mergeDuplicateClauseSectionsOnPages(pagesHost);
  } finally {
    cleanup();
  }
}

function pageInners(pagesHost: HTMLElement): HTMLDivElement[] {
  return Array.from(
    pagesHost.querySelectorAll(".lease-print-page-inner"),
  ) as HTMLDivElement[];
}

/** ย้ายบล็อกท้ายหน้าที่ล้นไปหน้าถัดไป */
function pushOverflowForward(
  pagesHost: HTMLElement,
  maxH: number,
): void {
  const inners = pageInners(pagesHost);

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

/**
 * ดึงบล็อกจากหน้าถัดไปกลับมาถ้ายังมีพื้นที่ว่าง
 * แก้กรณีข้อ A. ไปหน้าใหม่ทั้งที่หน้าก่อนมีที่เหลือ
 */
function pullUnderfilledBackward(pagesHost: HTMLElement, maxH: number): void {
  let inners = pageInners(pagesHost);

  for (let i = 0; i < inners.length - 1; i++) {
    const inner = inners[i]!;
    const next = inners[i + 1];
    if (!next?.firstChild) continue;

    while (next.firstChild) {
      const node = next.firstChild!;
      inner.appendChild(node);
      if (inner.scrollHeight > maxH + 2) {
        inner.removeChild(node);
        next.insertBefore(node, next.firstChild);
        break;
      }
    }
  }

  inners = pageInners(pagesHost);
  for (const inner of inners) {
    if (inner.childNodes.length === 0) {
      inner.parentElement?.remove();
    }
  }
}

/** ย้ายบล็อกท้ายหน้าที่ล้นไปหน้าถัดไป — กัน overflow แล้วดึงกลับถ้าว่าง */
function rebalanceOverflowPages(
  pagesHost: HTMLElement,
  _measure: HTMLDivElement,
  maxH: number,
): void {
  pushOverflowForward(pagesHost, maxH);
  pullUnderfilledBackward(pagesHost, maxH);
  pushOverflowForward(pagesHost, maxH);
}
