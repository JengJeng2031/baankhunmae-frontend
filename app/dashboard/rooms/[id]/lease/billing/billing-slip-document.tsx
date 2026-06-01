import { documentLogoSrc } from "../document-logo";
import { BILLING_BUSINESS, BILLING_PAYMENT_NOTE } from "./billing-business-constants";
import { formatMoney } from "./billing-format";
import type { BillingPrintData } from "./billing-types";

function BillingDocHeader({ title }: { title: string }) {
  return (
    <header className="billing-doc-header">
      <h1 className="billing-slip-title">{title}</h1>
      <div className="billing-header-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={documentLogoSrc()}
          alt={BILLING_BUSINESS.name}
          className="billing-logo"
          width={140}
          height={70}
          crossOrigin="anonymous"
          decoding="sync"
        />
        <div className="billing-header-info">
          <p className="billing-slip-business-name">{BILLING_BUSINESS.name}</p>
          <p className="billing-slip-address">{BILLING_BUSINESS.addressLine}</p>
          <p className="billing-slip-meta-line">
            เลขประจำตัวผู้เสียภาษี {BILLING_BUSINESS.taxId}
          </p>
          <p className="billing-slip-meta-line">
            โทร. {BILLING_BUSINESS.phone} / อีเมล. {BILLING_BUSINESS.email}
          </p>
        </div>
      </div>
    </header>
  );
}

function SlipCopy({
  data,
  copyLabel,
}: {
  data: BillingPrintData;
  copyLabel: "ต้นฉบับ (Original)" | "สำเนา (Copy)";
}) {
  const title =
    data.kind === "invoice"
      ? "ใบแจ้งหนี้ (Invoice)"
      : "ใบเสร็จรับเงิน (Receipt)";
  const signerLabel = data.kind === "invoice" ? "ผู้วางบิล" : "ผู้รับเงิน";
  const slipSubtitle =
    data.kind === "moveInReceipt"
      ? "ใบเสร็จแรกเข้า"
      : data.kind === "depositReceipt"
        ? "ใบเสร็จเงินประกันห้อง"
        : null;

  return (
    <section className="billing-slip">
      <BillingDocHeader title={title} />
      {slipSubtitle ? (
        <p className="billing-slip-subtitle">{slipSubtitle}</p>
      ) : null}
      <p className="billing-slip-copy-label">{copyLabel}</p>

      <div className="billing-slip-grid">
        <div className="billing-slip-col billing-slip-col-left">
          <p>
            <span className="billing-label">เลขที่(ID)</span> {data.documentId}
          </p>
          <p>
            <span className="billing-label">วันที่(Date)</span> {data.documentDate}
          </p>
          <p>
            <span className="billing-label">ห้อง(Room)</span> {data.roomDisplay}
          </p>
          <p>
            <span className="billing-label">พนักงาน(Staff)</span>{" "}
            {BILLING_BUSINESS.staffName}
          </p>
          {data.refDocumentId ? (
            <p>
              <span className="billing-label">เลขที่อ้างอิง(Ref)</span>{" "}
              {data.refDocumentId}
            </p>
          ) : null}
        </div>
        <div className="billing-slip-col billing-slip-col-right">
          <p className="billing-customer-title">ลูกค้า(Customer)</p>
          <p>{data.customer.name}</p>
          <p>{data.customer.address}</p>
          <p>เลขประจำตัวผู้เสียภาษี {data.customer.taxId}</p>
          <p>โทร {data.customer.phone}</p>
        </div>
      </div>

      <table className="billing-table">
        <thead>
          <tr>
            <th className="billing-th-num">
              <span className="billing-th-label">ลำดับ(#)</span>
            </th>
            <th className="billing-th-desc">
              <span className="billing-th-label">รายการชำระ (Description)</span>
            </th>
            <th className="billing-th-price">
              <span className="billing-th-label">ราคา(Price)</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {data.lineItems.map((row, i) => (
            <tr key={i} className="billing-line-row">
              <td className="billing-td-num">{i + 1}</td>
              <td className="billing-td-desc">{row.description}</td>
              <td className="billing-td-price">{formatMoney(row.amount)}</td>
            </tr>
          ))}
          <tr className="billing-total-row">
            <td className="billing-total-words" rowSpan={2}>
              {data.totalWords}
            </td>
            <td className="billing-total-label">จำนวนเงินรวมทั้งสิ้น</td>
            <td className="billing-total-amount" rowSpan={2}>
              {formatMoney(data.totalAmount)} บาท
            </td>
          </tr>
          <tr className="billing-total-row">
            <td className="billing-total-label-en">(Total amount)</td>
          </tr>
        </tbody>
      </table>

      <p className="billing-note-label">หมายเหตุ(Note)</p>
      {data.note ? (
        <p className="billing-note-text">{data.note}</p>
      ) : (
        <p className="billing-note-text billing-note-empty">&nbsp;</p>
      )}

      <p className="billing-sign-line">
        ลงชื่อ ............................................. {signerLabel}
      </p>
      <p className="billing-sign-line">( ........................................... )</p>

      {data.kind === "invoice" ? (
        <p className="billing-payment-note whitespace-pre-line">
          {BILLING_PAYMENT_NOTE}
        </p>
      ) : null}
    </section>
  );
}

export function BillingSlipDocument({ data }: { data: BillingPrintData }) {
  return (
    <article className="billing-print-document lease-print-document" lang="th">
      <div className="billing-print-page">
        <SlipCopy data={data} copyLabel="ต้นฉบับ (Original)" />
        <div className="billing-half-divider" role="separator" aria-hidden />
        <SlipCopy data={data} copyLabel="สำเนา (Copy)" />
      </div>
    </article>
  );
}
