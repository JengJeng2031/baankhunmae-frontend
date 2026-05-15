declare module "html2pdf.js/dist/html2pdf.bundle.min.js" {
  const html2pdf: import("html2pdf.js").default;
  export default html2pdf;
}

declare module "html2pdf.js" {
  interface Html2PdfOptions {
    margin?: number | [number, number] | [number, number, number, number];
    filename?: string;
    image?: {
      type?: "jpeg" | "png" | "webp";
      quality?: number;
    };
    enableLinks?: boolean;
    html2canvas?: object;
    jsPDF?: {
      unit?: string;
      format?: string | [number, number];
      orientation?: "portrait" | "landscape";
    };
    /** https://github.com/eKoopmans/html2pdf.js#page-breaks */
    pagebreak?: {
      mode?: string | string[];
      before?: string | string[];
      after?: string | string[];
      avoid?: string | string[];
    };
  }

  interface Html2PdfWorker {
    from(src: HTMLElement | string | HTMLCanvasElement | HTMLImageElement): this;
    to(target: "container" | "canvas" | "img" | "pdf"): this;
    toContainer(): this;
    toCanvas(): this;
    toImg(): this;
    toPdf(): this;
    output(type?: string, options?: unknown, src?: "pdf" | "img"): Promise<unknown>;
    outputPdf(type?: string, options?: unknown): Promise<unknown>;
    outputImg(type?: string, options?: unknown): Promise<unknown>;
    save(filename?: string): Promise<void>;
    set(options: Html2PdfOptions): this;
    get(key: string, cbk?: (value: unknown) => void): Promise<unknown>;
    then<T>(
      onFulfilled?: (value: unknown) => T | PromiseLike<T>,
      onRejected?: (reason: unknown) => unknown,
    ): Promise<T>;
    thenCore<T>(
      onFulfilled?: (value: unknown) => T | PromiseLike<T>,
      onRejected?: (reason: unknown) => unknown,
    ): Promise<T>;
    thenExternal<T>(
      onFulfilled?: (value: unknown) => T | PromiseLike<T>,
      onRejected?: (reason: unknown) => unknown,
    ): Promise<T>;
    catch<T>(onRejected?: (reason: unknown) => T | PromiseLike<T>): Promise<T>;
    catchExternal<T>(
      onRejected?: (reason: unknown) => T | PromiseLike<T>,
    ): Promise<T>;
    error(msg: string): void;
  }

  interface Html2PdfStatic {
    (): Html2PdfWorker;
    new (): Html2PdfWorker;
    (element: HTMLElement, options?: Html2PdfOptions): Promise<void>;
    new (element: HTMLElement, options?: Html2PdfOptions): Promise<void>;
    Worker: new () => Html2PdfWorker;
  }

  const html2pdf: Html2PdfStatic;
  export default html2pdf;
}
