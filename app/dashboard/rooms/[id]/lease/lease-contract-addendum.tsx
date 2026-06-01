/** ส่วน «เพิ่มเติม สัญญาเช่า» ท้ายสัญญา — การต่อสัญญาและตารางบันทึกรายเดือน */

const RENEWAL_YEARS = [2, 3, 4] as const;

function RenewalTrackRow({ yearNo }: { yearNo: number }) {
  return (
    <div className="lease-renewal-row">
      <p className="lease-renewal-label">
        ต่อสัญญาเช่า (เช่าต่อปีที่ {yearNo})
      </p>
      <div className="lease-renewal-grid" aria-hidden>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
          <div key={month} className="lease-renewal-cell">
            <span className="lease-renewal-cell-date" />
            <span className="lease-renewal-cell-num">{month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LeaseContractAddendum() {
  return (
    <section
      className="lease-clause lease-addendum"
      data-clause-n="A"
      data-clause-title="เพิ่มเติม สัญญาเช่า"
    >
      <p className="lease-addendum-heading">เพิ่มเติม สัญญาเช่า</p>
      <div className="lease-clause-body">
        <p className="lease-addendum-subtitle">ข้อ 1.</p>
        <p className="lease-addendum-text">
          <strong>การต่อสัญญาเช่า :</strong> หาก &quot;ผู้เช่า&quot;
          มีความประสงค์จะทำการต่อสัญญาเช่า ให้สัญญาเช่าฉบับนี้มีผลบังคับใช้เช่นเดิมต่อไปอีก
          1 ปี และ/หรือ หาก &quot;ผู้เช่า&quot; ไม่ทำการแจ้งออกล่วงหน้าอย่างน้อย 30
          วัน ก่อนหมดสัญญาเช่า{" "}
          <span className="lease-addendum-underline">
            ให้ถือเป็นการต่อสัญญาเช่าต่อไปอีกครั้งละ 1 ปี (12 เดือน)
            ทั้งนี้ให้เป็นไปตามเงื่อนไขเดิมตามสัญญาเช่าทุกประการ
          </span>
        </p>
        {RENEWAL_YEARS.map((yearNo) => (
          <RenewalTrackRow key={yearNo} yearNo={yearNo} />
        ))}
      </div>
    </section>
  );
}
