"use client";

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import { paginateLeaseSource } from "./lease-paginate";
import {
  LEASE_INVENTORY_CHECKLIST,
  LEASE_LANDLORD,
  LEASE_PLACE_NAME,
  LEASE_PROPERTY_ADDRESS,
  inventoryItemChecked,
} from "./lease-contract-constants";
import {
  formatMeterReading,
  formatNationalId,
  formatRenterAddress,
  formatThaiLongDate,
  formatThaiShortDate,
} from "./lease-contract-format";
import { documentLogoSrc } from "./document-logo";

export type LeasePrintRenter = {
  title: string;
  firstName: string;
  lastName: string;
  phone: string;
  nationalId: string;
  addressLine: string;
  subdistrict: string;
  district: string;
  province: string;
  postalCode: string;
};

export type LeasePrintData = {
  buildingName: string;
  roomLabel: string;
  leaseTermMonths: number;
  startedAt: string;
  leaseExpectedEndAt: string | null;
  waterMeterOnMoveIn: number | null;
  electricMeterOnMoveIn: number | null;
  renter: LeasePrintRenter;
  inventoryNames: string[];
};

function Clause({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      className="lease-clause"
      data-clause-n={String(n)}
      data-clause-title={title}
    >
      <p className="lease-clause-title">
        ข้อ {n}. {title}
      </p>
      <div className="lease-clause-body">{children}</div>
    </section>
  );
}

function DocHeader({
  buildingName,
  termMonths,
  startLong,
}: {
  buildingName: string;
  termMonths: number;
  startLong: string;
}) {
  return (
    <header className="lease-doc-header">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={documentLogoSrc()}
        alt="บ้านคุณแม่"
        className="lease-logo"
        width={220}
        height={120}
        crossOrigin="anonymous"
        decoding="sync"
      />
      <h1 className="lease-title">สัญญาเช่า {termMonths} เดือน</h1>
      <div className="lease-doc-meta-right">
        <p>สัญญาฉบับนี้ทำขึ้น ณ {LEASE_PLACE_NAME}</p>
        <p>วันที่ทำสัญญา {startLong}</p>
      </div>
      <div className="lease-doc-meta-left">
        <p>ทำที่_______{LEASE_PLACE_NAME}________</p>
        <p>วันที่ {startLong}</p>
      </div>
    </header>
  );
}

function PartiesBlock({
  tenantName,
  tenantAddress,
  tenantNationalId,
  tenantPhone,
}: {
  tenantName: string;
  tenantAddress: string;
  tenantNationalId: string;
  tenantPhone: string;
}) {
  return (
    <p className="lease-parties">
      สัญญาฉบับนี้ทำขึ้นระหว่าง ผู้ให้เช่า: {LEASE_LANDLORD.name}
      <br />
      เลขบัตรประชาชน {formatNationalId(LEASE_LANDLORD.nationalId)} โทรศัพท์{" "}
      {LEASE_LANDLORD.phone}
      <br />
      และ ผู้เช่า: {tenantName}
      <br />
      เลขบัตรประชาชน {formatNationalId(tenantNationalId)}
      <br />
      ที่อยู่ตามทะเบียนบ้าน {tenantAddress}
      <br />
      โทรศัพท์ {tenantPhone.trim() || "—"}
    </p>
  );
}

export function LeaseContractPrintDocument({ data }: { data: LeasePrintData }) {
  const sourceRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const tenantName = `${data.renter.title}${data.renter.firstName} ${data.renter.lastName}`;
  const tenantAddress = formatRenterAddress(data.renter);
  const startLong = formatThaiLongDate(data.startedAt);
  const startShort = formatThaiShortDate(data.startedAt);
  const endShort = data.leaseExpectedEndAt
    ? formatThaiShortDate(data.leaseExpectedEndAt)
    : "—";
  const termMonths = data.leaseTermMonths;
  const inventoryNames = data.inventoryNames;

  useLayoutEffect(() => {
    const source = sourceRef.current;
    const pages = pagesRef.current;
    if (!source || !pages) return;

    const run = () => paginateLeaseSource(source, pages);
    run();

    const fonts = document.fonts;
    if (fonts?.ready) {
      void fonts.ready.then(run);
    }
    window.addEventListener("resize", run);
    return () => window.removeEventListener("resize", run);
  }, [data]);

  return (
    <article className="lease-print-document" lang="th">
      <div ref={sourceRef} className="lease-print-source" aria-hidden>
        <DocHeader
          buildingName={data.buildingName}
          termMonths={termMonths}
          startLong={startLong}
        />
        <PartiesBlock
          tenantName={tenantName}
          tenantAddress={tenantAddress}
          tenantNationalId={data.renter.nationalId}
          tenantPhone={data.renter.phone}
        />

        <Clause n={1} title="ทรัพย์สินที่เช่า">
          <p>
            ผู้ให้เช่าตกลงให้เช่า {data.roomLabel} ตั้งอยู่ที่{" "}
            {LEASE_PROPERTY_ADDRESS} เพื่อใช้เป็นที่พักอาศัยเท่านั้น
            ห้ามใช้ประกอบธุรกิจ ค้าขาย เก็บสินค้า หรือกิจกรรมที่ผิดกฎหมาย
          </p>
        </Clause>

        <Clause n={2} title="ระยะเวลาการเช่า">
          <p>
            กำหนดเช่า {termMonths} เดือน เริ่มวันที่ ___{startShort}___ ถึง ___
            {endShort}___ เมื่อครบกำหนด หากผู้เช่าต้องการต่อสัญญา
            ต้องแจ้งล่วงหน้า 30 วัน หากไม่แจ้ง
            ถือว่าสิ้นสุดสัญญาทันทีโดยไม่ต้องบอกกล่าว
          </p>
        </Clause>

        <Clause n={3} title="ค่าเช่าและกำหนดชำระ">
          <p>
            ค่าเช่า ห้องแอร์ เดือนละ 3,500 บ. ห้องแอร์+เฟอร์นิเจอร์ เดือนละ 3,500
            บ. /ห้องพัดลม เดือนละ 2,500 บ. ห้องพัดลม+เฟอร์นิเจอร์ 3,000 บ.
            ต้องชำระไม่เกินวันที่ 5 ของทุกเดือน หากเกินกำหนดคิดค่าปรับวันละ 100
            บาท หากค้างชำระเกิน 15 วัน ผู้ให้เช่ามีสิทธิบอกเลิกสัญญาและริบเงินประกันได้ทันที
          </p>
        </Clause>

        <Clause n={4} title="เงินประกัน และค่าเช่าล่วงหน้า">
          <p>ผู้เช่าตกลงชำระในวันทำสัญญาดังนี้</p>
          <p>
            1.เงินประกันความเสียหาย จำนวน ห้องแอร์ 3,500 บ. ห้องแอร์+เฟอร์นิเจอร์
            4,000 บ. /ห้องพัดลม 2,500 บ. ห้องพัดลม+เฟอร์นิเจอร์ 3,000
            บ.(เท่ากับค่าเช่า1เดือน)
          </p>
          <p>
            2.ค่าเช่าล่วงหน้า จำนวน ห้องแอร์ 3,500 บ. ห้องแอร์+เฟอร์นิเจอร์ 3,500
            บ. /ห้องพัดลม 2,500 บ. ห้องพัดลม+เฟอร์นิเจอร์ 3,000 บ.
            (สำหรับเดือนแรก)
          </p>
          <p>
            รวมชำระทั้งสิ้น ห้องแอร์ 7,000 บ. ห้องแอร์ + เฟอร์นิเจอร์ 7,500 บ.
            /ห้องพัดลม 5,000 บ. ห้องพัดลม + เฟอร์นิเจอร์ 6,000 บาท
            เงินประกันใช้ค้ำประกัน
          </p>
          <ul className="lease-dash-list">
            <li>ค่าเช่าค้าง</li>
            <li>ค่าน้ำ ค่าไฟ</li>
            <li>ค่าเสียหาย</li>
            <li>ค่ากุญแจ(กรณีสูญหาย)</li>
            <li>
              ค่าทำความสะอาด (ห้องพัดลม500บ. / ห้องแอร์1,000บาท.)
              เงินประกันจะคืนภายใน 14–30 วัน หลังตรวจสอบห้องเรียบร้อยแล้ว
            </li>
          </ul>
        </Clause>

        <Clause n={5} title="ค่าน้ำค่าไฟ">
          <p>
            ค่าไฟ หน่วยละ 7 บาท
            <br />
            ค่าน้ำ(บาดาลระบบกรองอย่างดี) หน่วยละ 5 บาท ต้องชำระพร้อมค่าเช่าทุกเดือน
          </p>
        </Clause>

        <Clause n={6} title="ข้อกำหนด และข้อห้าม">
          <p>ผู้เช่าตกลงว่า</p>
          <ol className="lease-ol">
            <li><strong>1. ห้ามเลี้ยงสัตว์ทุกประเภท</strong></li>
            <li><strong>2. ห้ามสูบบุหรี่ภายในห้อง</strong></li>
            <li>
              <strong>3. ห้ามดื่มสุราและส่งเสียงดัง</strong>ภายในห้องหรือบริเวณที่พัก
              และห้ามส่งเสียงดังรบกวนผู้อื่นหลังเวลา 22.00 น.
            </li>
            <li>
              <strong>4. อนุญาตให้พักอาศัยไม่เกิน3คน/ห้อง</strong> (หากตรวจพบว่ามีผู้อาศัยเกินกำหนด
              ผู้ให้เช่ามีสิทธิบอกเลิกสัญญาทันที)
            </li>
            <li><strong>5. ห้ามดัดแปลง เจาะผนัง ต่อเติม ติดตั้งสิ่งใด โดยเด็ดขาด</strong></li>
            <li><strong>6. ห้ามเล่นการพนันทุกชนิด</strong>ภายในห้อง</li>
            <li><strong>7. ห้ามเสพหรือครอบครองยาเสพติด</strong></li>
            <li>
              <strong>8. ห้ามทิ้งขยะ ผ้าอนามัย ทิชชู หรือสิ่งใดลงในชักโครกหรือท่อระบายน้ำ</strong>
            </li>
            <li>
              <strong>9. ห้ามใช้เตาแก็สหรือก่อฟืนไฟภายในห้อง ให้ใช้ได้เฉพาะเครื่องใช้ไฟฟ้าเท่านั้น</strong>
            </li>
            <li>
              <strong>10. ห้ามปล่อยเช่าช่วงหรือให้ผู้อื่นเช่าแทน </strong>
              <strong>
                *หากฝ่าฝืนข้อใดข้อหนึ่ง ผู้ให้เช่ามีสิทธิบอกเลิกสัญญาและให้ผู้เช่าย้ายออกทันที*
              </strong>
            </li>
          </ol>
        </Clause>

        <Clause n={7} title="สิ่งผิดกฎหมาย">
          <p>
            ห้ามเล่นการพนัน เสพยา ครอบครองสิ่งผิดกฎหมาย
            ผู้ให้เช่ามีสิทธิแจ้งเจ้าหน้าที่และยกเลิกสัญญาทันที
          </p>
        </Clause>

        <Clause n={8} title="การสูบบุหรี่">
          <p>
            ห้ามสูบบุหรี่ภายในห้อง สูบได้เฉพาะจุดที่กำหนด
            ฝ่าฝืนคิดค่าทำความสะอาดตามจริง
          </p>
        </Clause>

        <Clause n={9} title="สุขาภิบาล">
          <p>
            ห้ามทิ้งขยะ ผ้าอนามัย ทิชชู หรือสิ่งใดลงชักโครก
            หากท่ออุดตัน ผู้เช่ารับผิดชอบค่าซ่อมทั้งหมด
          </p>
        </Clause>

        <Clause n={10} title="การดัดแปลง">
          <p>
            ห้ามเจาะผนัง ต่อเติม หรือติดตั้งอุปกรณ์เสี่ยงไฟไหม้โดยไม่ได้รับอนุญาต
          </p>
        </Clause>

        <Clause n={11} title="การตรวจสอบห้อง">
          <p>
            ผู้ให้เช่ามีสิทธิเข้าตรวจสอบโดยมิแจ้งล่วงหน้า
            กรณีฉุกเฉินสามารถเข้าตรวจสอบได้ทันที
          </p>
        </Clause>

        <Clause n={12} title="บุคคลค้างคืน">
          <p>ห้ามให้บุคคลอื่นค้างคืนโดยไม่ได้แจ้ง ฝ่าฝืนถือว่าผิดสัญญา</p>
        </Clause>

        <Clause n={13} title="การเลิกสัญญาก่อนกำหนด">
          <p>
            หากผู้เช่ายกเลิกสัญญาก่อนครบกำหนด ถือว่าผิดสัญญา
            ผู้ให้เช่าสามารถริบเงินประกันได้
          </p>
        </Clause>

        <Clause n={14} title="การทิ้งทรัพย์สิน">
          <p>
            หากย้ายออก และทิ้งทรัพย์สินเกิน 7 วัน ถือว่าสละสิทธิ
            ผู้ให้เช่ามีสิทธิจัดการทรัพย์สินดังกล่าว
          </p>
        </Clause>

        <Clause n={15} title="ทรัพย์สินภายในห้อง">
          <ul className="lease-checklist">
            {LEASE_INVENTORY_CHECKLIST.map((item) => {
              const checked = inventoryItemChecked(
                inventoryNames,
                item.keywords,
              );
              return (
                <li key={item.label}>
                  <span className="lease-check" aria-hidden>
                    {checked ? "☑" : "☐"}
                  </span>{" "}
                  {item.label}
                </li>
              );
            })}
          </ul>
        </Clause>

        <section className="lease-clause">
          <p className="lease-clause-title">ข้อมูลตอนเข้าอยู่</p>
          <div className="lease-clause-body">
            <p>
              -เลขมิเตอร์ไฟฟ้าก่อนเข้าอยู่:____
              {formatMeterReading(data.electricMeterOnMoveIn)}____
            </p>
            <p>
              -เลขมิเตอร์น้ำก่อนเข้าอยู่:____
              {formatMeterReading(data.waterMeterOnMoveIn)}____
            </p>
          </div>
        </section>

        <section className="lease-clause">
          <p>
            การฝ่าฝืนข้อกำหนดข้อใดข้อหนึ่งถือเป็นการผิดสัญญาอย่างมีนัยสำคัญ
            ผู้ให้เช่ามีสิทธิ
          </p>
          <ul className="lease-dash-list">
            <li>บอกเลิกสัญญาทันที</li>
            <li>ให้ผู้เช่าย้ายออกทันที</li>
            <li>ริบเงินประกันทั้งหมด</li>
            <li>เรียกค่าเสียหายเพิ่มเติมได้หากเกิดความเสียหายเกินประกัน</li>
          </ul>
        </section>

        <section className="lease-signatures">
          <p className="lease-clause-title">การลงนามในสัญญา</p>
          <p>ลงชื่อ_________________ผู้ให้เช่า</p>
          <p>ลงชื่อ_________________ผู้เช่า</p>
          <p>วันที่____/_______/______</p>
        </section>
      </div>
      <div ref={pagesRef} className="lease-print-pages" />
    </article>
  );
}
