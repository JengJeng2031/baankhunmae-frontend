import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="w-full max-w-3xl">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          นโยบายข้อมูลส่วนบุคคล
        </h1>
        <p className="mt-2 text-foreground/70">
          สรุปหลักการจัดการข้อมูลในระบบ BAANKHUNMAE (ฝั่งที่เราออกแบบไว้)
        </p>
      </header>

      <div className="space-y-8 text-sm leading-relaxed text-foreground/85">
        <section className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-950">
          <h2 className="text-base font-semibold text-foreground">
            1. ข้อมูลที่เก็บ
          </h2>
          <p className="mt-2 text-foreground/75">
            ระบบเก็บข้อมูลผู้เช่าและเอกสารที่คุณกรอก/แนบ เช่น ชื่อ ที่อยู่
            เลขประจำตัวประชาชน รูปบัตร และรูปยานพาหนะ เพื่อใช้ในการบริหารห้องเช่า
            ตามที่คุณป้อนเข้าระบบ
          </p>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-950">
          <h2 className="text-base font-semibold text-foreground">
            2. การเข้ารหัสและการเก็บรักษา (at rest)
          </h2>
          <p className="mt-2 text-foreground/75">
            ชั้นฐานข้อมูล (เช่น PostgreSQL บน Railway) ควรใช้บริการที่รองรับการเข้ารหัสพื้นที่จัดเก็บตามมาตรฐานผู้ให้บริการคลาวด์
            การเข้ารหัสเฉพาะคอลัมน์ (field-level) สำหรับเลขบัตรหรือที่อยู่สามารถเพิ่มได้ในอนาคตหากต้องการมาตรฐานสูงขึ้น
          </p>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-950">
          <h2 className="text-base font-semibold text-foreground">
            3. บันทึกระบบ (logs) และ payload
          </h2>
          <p className="mt-2 text-foreground/75">
            เราออกแบบให้เส้นทาง API หลักไม่บันทึก body ของคำขอลง log
            และบันทึกประวัติ Audit เป็นข้อความสรุปเท่านั้น
            ไม่เก็บเลขบัตร ที่อยู่เต็ม หรือ payload ฟอร์มในตาราง Audit
          </p>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-950">
          <h2 className="text-base font-semibold text-foreground">
            4. สิทธิ์เข้าถึงเอกสารแนบ
          </h2>
          <p className="mt-2 text-foreground/75">
            รูปเอกสารและรูปยานพาหนะให้บริการผ่าน URL ภายในแอปที่ตรวจสอบการล็อกอินแล้ว
            (ส่งผ่านฝั่งเซิร์ฟเวอร์ของ Next ไปยัง API พร้อมโทเค็น) — ไม่เปิดเป็นไฟล์สาธารณะโดยตรงจากพาธเดิม
            ผู้ใช้ที่ไม่ล็อกอินไม่ควรเปิดดูไฟล์ได้
          </p>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-950">
          <h2 className="text-base font-semibold text-foreground">
            5. การเข้าถึง API
          </h2>
          <p className="mt-2 text-foreground/75">
            คำขอไปยัง API หลักต้องใช้โทเค็นหลังล็อกอิน เพื่อลดการดึงข้อมูลโดยไม่ได้รับอนุญาต
          </p>
        </section>
      </div>

      <p className="mt-10 text-center text-sm text-foreground/55">
        <Link
          href="/dashboard"
          className="text-brand underline decoration-brand/30 underline-offset-2 hover:text-brand-hover"
        >
          กลับแดชบอร์ด
        </Link>
      </p>
    </div>
  );
}
