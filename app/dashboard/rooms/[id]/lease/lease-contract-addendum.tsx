import { leaseRenewalPeriodLabels } from "@/lib/lease-term";

/** ส่วน «เพิ่มเติม สัญญาเช่า» ท้ายสัญญา — การต่อสัญญาและตารางบันทึกรายเดือน */

/** แถวตารางบันทึกต่อสัญญา — เช่าต่อปีที่ 2–6 (5 แถว) */
const RENEWAL_TRACK_ROWS = [2, 3, 4, 5, 6] as const;

const RENEWAL_GRID_MONTHS = 12;

function RenewalTrackRow({ yearNo }: { yearNo: number }) {
  return (
    <div className="lease-renewal-row">
      <p className="lease-renewal-label">
        ต่อสัญญาเช่า
      </p>
      <div className="lease-renewal-grid" aria-hidden>
        {Array.from({ length: RENEWAL_GRID_MONTHS }, (_, i) => i + 1).map((month) => (
          <div key={month} className="lease-renewal-cell">
            <span className="lease-renewal-cell-date" />
            <span className="lease-renewal-cell-num">{month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

type Props = { leaseTermMonths: number };

export function LeaseContractAddendum({ leaseTermMonths }: Props) {
  const period = leaseRenewalPeriodLabels(leaseTermMonths);

  return (
    <section
      className="lease-clause lease-addendum"
      data-clause-n="A"
      data-clause-title="เพิ่มเติม สัญญาเช่า"
    >
      <p className="lease-clause-title">ข้อ A. เพิ่มเติม สัญญาเช่า</p>
      <div className="lease-clause-body">
        <div className="lease-addendum-intro">
          <p className="lease-addendum-subtitle">ข้อ 1.</p>
          <p className="lease-addendum-text">
            <strong>การต่อสัญญาเช่า : </strong> หาก &quot;ผู้เช่า&quot;
            มีความประสงค์จะทำการต่อสัญญาเช่า ให้สัญญาเช่าฉบับนี้มีผลบังคับใช้เช่นเดิมต่อไปอีก{" "}
            {period.extendOnce} และ/หรือ หาก &quot;ผู้เช่า&quot; ไม่ทำการแจ้งออกล่วงหน้าอย่างน้อย
            30 วัน ก่อนหมดสัญญาเช่า{" "}
            <span className="lease-addendum-underline">
              ให้ถือเป็นการต่อสัญญาเช่าต่อไปอีกครั้งละ {period.eachRenewal} (
              {period.periodDetail}) ทั้งนี้ให้เป็นไปตามเงื่อนไขเดิมตามสัญญาเช่าทุกประการ
            </span>
          </p>
        </div>
        {RENEWAL_TRACK_ROWS.map((yearNo) => (
          <RenewalTrackRow key={yearNo} yearNo={yearNo} />
        ))}
      </div>
    </section>
  );
}
