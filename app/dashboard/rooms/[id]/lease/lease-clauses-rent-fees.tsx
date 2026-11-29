import type { ReactNode } from "react";
import {
  formatLeaseBaht,
  LEASE_FEE_TIERS,
  leaseMoveInTotalBaht,
} from "./lease-contract-constants";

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

const { air, airFurn, airFurnFridge, airFurnSpecialFridge, fan, fanFurn } =
  LEASE_FEE_TIERS;

/** ข้อ 3–4 สัญญาเช่า — อัตราคงที่ตาม LEASE_FEE_TIERS */
export function LeaseClausesRentAndDeposit() {
  return (
    <>
      <Clause n={3} title="ค่าเช่าและกำหนดชำระ">
        <p>
          ค่าเช่า {air.label} เดือนละ {formatLeaseBaht(air.monthlyRentBaht)} บ.{" "}
          {airFurn.label} เดือนละ {formatLeaseBaht(airFurn.monthlyRentBaht)} บ.{" "}
          {airFurnFridge.label} เดือนละ{" "}
          {formatLeaseBaht(airFurnFridge.monthlyRentBaht)} บ.{" "}
          {airFurnSpecialFridge.label} เดือนละ{" "}
          {formatLeaseBaht(airFurnSpecialFridge.monthlyRentBaht)} บ. /{fan.label} เดือนละ{" "}
          {formatLeaseBaht(fan.monthlyRentBaht)} บ. {fanFurn.label}{" "}
          {formatLeaseBaht(fanFurn.monthlyRentBaht)} บ. ต้องชำระไม่เกินวันที่ 5
          ของทุกเดือน หากเกินกำหนดคิดค่าปรับวันละ 100 บาท หากค้างชำระเกิน 15 วัน
          ผู้ให้เช่ามีสิทธิบอกเลิกสัญญาและริบเงินประกันได้ทันที
        </p>
      </Clause>

      <Clause n={4} title="เงินประกัน และค่าเช่าล่วงหน้า">
        <p>ผู้เช่าตกลงชำระในวันทำสัญญาดังนี้</p>
        <p>
          1.เงินประกันความเสียหาย จำนวน {air.label}{" "}
          {formatLeaseBaht(air.depositBaht)} บ. {airFurn.label}{" "}
          {formatLeaseBaht(airFurn.depositBaht)} บ. {airFurnFridge.label}{" "}
          {formatLeaseBaht(airFurnFridge.depositBaht)} บ.{" "}
          {airFurnSpecialFridge.label}{" "}
          {formatLeaseBaht(airFurnSpecialFridge.depositBaht)} บ. /{fan.label}{" "}
          {formatLeaseBaht(fan.depositBaht)} บ. {fanFurn.label}{" "}
          {formatLeaseBaht(fanFurn.depositBaht)} บ.(เท่ากับค่าเช่า1เดือน)
        </p>
        <p>
          2.ค่าเช่าล่วงหน้า จำนวน {air.label}{" "}
          {formatLeaseBaht(air.monthlyRentBaht)} บ. {airFurn.label}{" "}
          {formatLeaseBaht(airFurn.monthlyRentBaht)} บ. {airFurnFridge.label}{" "}
          {formatLeaseBaht(airFurnFridge.monthlyRentBaht)} บ.{" "}
          {airFurnSpecialFridge.label}{" "}
          {formatLeaseBaht(airFurnSpecialFridge.monthlyRentBaht)} บ. /{fan.label}{" "}
          {formatLeaseBaht(fan.monthlyRentBaht)} บ. {fanFurn.label}{" "}
          {formatLeaseBaht(fanFurn.monthlyRentBaht)} บ. (สำหรับเดือนแรก)
        </p>
        <p>
          รวมชำระทั้งสิ้น {air.label}{" "}
          {formatLeaseBaht(leaseMoveInTotalBaht(air))} บ. {airFurn.label}{" "}
          {formatLeaseBaht(leaseMoveInTotalBaht(airFurn))} บ.{" "}
          {airFurnFridge.label}{" "}
          {formatLeaseBaht(leaseMoveInTotalBaht(airFurnFridge))} บ.{" "}
          {airFurnSpecialFridge.label}{" "}
          {formatLeaseBaht(leaseMoveInTotalBaht(airFurnSpecialFridge))} บ. /{fan.label}{" "}
          {formatLeaseBaht(leaseMoveInTotalBaht(fan))} บ. {fanFurn.label}{" "}
          {formatLeaseBaht(leaseMoveInTotalBaht(fanFurn))} บาท เงินประกันใช้ค้ำประกัน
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
    </>
  );
}
