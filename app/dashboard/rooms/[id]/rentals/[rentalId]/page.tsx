import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerBackendUrl } from "@/lib/server-backend";

type Props = {
  params: Promise<{ id: string; rentalId: string }>;
};

export default async function RentalDetailPage({ params }: Props) {
  const { id: roomId, rentalId } = await params;
  const apiBase = getServerBackendUrl();
  const res = await fetch(
    `${getServerBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}`,
    { cache: "no-store" },
  );
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load renter (${res.status})`);

  const data = (await res.json()) as {
    id: string;
    startedAt: string;
    endedAt: string | null;
    room: { id: string; label: string; buildingName: string };
    renter: {
      title: string;
      firstName: string;
      lastName: string;
      nickname: string | null;
      phone: string;
      nationalId: string;
      birthDay: number;
      birthMonth: number;
      birthYear: number;
      nationality: string;
      addressLine: string;
      subdistrict: string;
      district: string;
      province: string;
      postalCode: string;
      documentCount: number;
      documentImages: { id: string; path: string }[];
    };
    vehicles: Array<{
      id: string;
      type: string;
      plateNumber: string;
      details: string | null;
      stickerNumber: string | null;
      remoteCode: string | null;
      photoCount: number;
      photoImages: { id: string; path: string }[];
    }>;
  };

  const r = data.renter;
  function fileSrc(path: string) {
    return `${apiBase}${path.startsWith("/") ? "" : "/"}${path}`;
  }
  const fullName = `${r.title}${r.firstName} ${r.lastName}`;
  const birthIso = `${String(r.birthYear).padStart(4, "0")}-${String(r.birthMonth).padStart(2, "0")}-${String(r.birthDay).padStart(2, "0")}`;

  return (
    <div className="w-full">
      <div className="mb-2">
        <Link
          href={`/dashboard/rooms/${encodeURIComponent(roomId)}`}
          className="inline-flex items-center gap-2 rounded-md px-1 py-1 text-sm font-medium text-brand hover:text-brand-hover"
        >
          <i className="fa-solid fa-angle-left" aria-hidden="true" />
          <span>กลับ</span>
        </Link>
      </div>
      <p className="text-sm text-foreground/60">
        {data.room.buildingName} · ห้อง {data.room.label}
      </p>
      <h1 className="mt-2 text-xl font-semibold text-foreground">
        ข้อมูลผู้เข้าพัก
      </h1>
      <p className="mt-1 text-sm text-foreground/55">
        เข้าพักเมื่อ{" "}
        {new Date(data.startedAt).toLocaleString("th-TH", {
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </p>
      {data.endedAt ? (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          สิ้นสุดการเช่าเมื่อ{" "}
          {new Date(data.endedAt).toLocaleString("th-TH", {
            dateStyle: "medium",
            timeStyle: "short",
          })}{" "}
          — แก้ไขข้อมูลจากหน้านี้ไม่ได้อีก
        </p>
      ) : null}

      <section className="mt-6 space-y-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-950">
        <h2 className="text-sm font-semibold text-foreground">ข้อมูลหลัก</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-foreground/55">ชื่อ-สกุล</dt>
            <dd className="text-right font-medium text-foreground">{fullName}</dd>
          </div>
          {r.nickname ? (
            <div className="flex justify-between gap-4">
              <dt className="text-foreground/55">ชื่อเล่น</dt>
              <dd className="text-right text-foreground">{r.nickname}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4">
            <dt className="text-foreground/55">โทรศัพท์</dt>
            <dd className="text-right text-foreground">{r.phone}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-foreground/55">เลขประชาชน</dt>
            <dd className="text-right text-foreground">{r.nationalId}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-foreground/55">เกิด</dt>
            <dd className="text-right text-foreground">{birthIso} (ค.ศ.)</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-foreground/55">สัญชาติ</dt>
            <dd className="text-right text-foreground">{r.nationality}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-foreground/55">เอกสารแนบ</dt>
            <dd className="text-right text-foreground">
              {r.documentCount} ไฟล์
            </dd>
          </div>
        </dl>

        {(r.documentImages?.length ?? 0) > 0 ? (
          <div className="border-t border-neutral-100 pt-4 dark:border-white/10">
            <p className="mb-3 text-xs font-medium text-foreground/55">
              รูปบัตรประชาชน / เอกสารที่แนบ
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {r.documentImages.map((d, idx) => (
                <a
                  key={d.id}
                  href={fileSrc(d.path)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={fileSrc(d.path)}
                    alt={`เอกสาร ${idx + 1}`}
                    className="h-36 w-full object-contain object-center hover:opacity-95"
                  />
                  <span className="sr-only">เปิดรูปเต็ม {idx + 1}</span>
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="mt-4 space-y-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-950">
        <h2 className="text-sm font-semibold text-foreground">ที่อยู่ตามทะเบียนบ้าน</h2>
        <p className="text-xs leading-relaxed text-foreground/55">
          <strong className="font-medium text-foreground/65">คำอธิบาย:</strong>{" "}
          <span className="text-foreground/55">ตำบล</span> คือเขตเล็กรองจากอำเภอ
          (ในกรุงเทพเรียก <span className="text-foreground/65">แขวง</span>) ·{" "}
          <span className="text-foreground/55">อำเภอ</span> คือเขตใหญ่รองจากจังหวัด
          (ในกรุงเทพเรียก <span className="text-foreground/65">เขต</span>)
        </p>
        <dl className="space-y-2 border-t border-neutral-100 pt-3 text-sm dark:border-white/10">
          <div>
            <dt className="text-xs font-medium text-foreground/50">
              เลขที่ / ซอย / ถนน / อาคาร / หมู่บ้าน (บรรทัดที่อยู่)
            </dt>
            <dd className="mt-0.5 text-foreground">{r.addressLine}</dd>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-brand">ตำบล / แขวง</dt>
              <dd className="mt-0.5 text-foreground">{r.subdistrict}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-brand">อำเภอ / เขต</dt>
              <dd className="mt-0.5 text-foreground">{r.district}</dd>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-foreground/50">จังหวัด</dt>
              <dd className="mt-0.5 text-foreground">{r.province}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-foreground/50">
                รหัสไปรษณีย์
              </dt>
              <dd className="mt-0.5 text-foreground">{r.postalCode}</dd>
            </div>
          </div>
        </dl>
      </section>

      <section className="mt-4 space-y-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-950">
        <h2 className="text-sm font-semibold text-foreground">ยานพาหนะ</h2>
        {data.vehicles.length === 0 ? (
          <p className="text-sm text-foreground/55">ไม่มีข้อมูล</p>
        ) : (
          <ul className="space-y-3">
            {data.vehicles.map((v) => (
              <li
                key={v.id}
                className="rounded-lg border border-neutral-100 p-3 text-sm dark:border-white/10"
              >
                <p className="font-medium text-foreground">
                  {v.type === "motorcycle" ? "มอเตอร์ไซต์" : "รถยนต์"} ·{" "}
                  {v.plateNumber}
                </p>
                {v.details ? (
                  <p className="mt-1 text-foreground/70">{v.details}</p>
                ) : null}
                <div className="mt-1 text-xs text-foreground/50">
                  สติ๊กเกอร์: {v.stickerNumber ?? "—"} · รีโมท:{" "}
                  {v.remoteCode ?? "—"} · รูป {v.photoCount}
                </div>
                {(v.photoImages?.length ?? 0) > 0 ? (
                  <div className="mt-3 border-t border-neutral-100 pt-3 dark:border-white/10">
                    <p className="mb-3 text-xs font-medium text-foreground/55">
                      รูปยานพาหนะ
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                      {v.photoImages.map((ph, pix) => (
                        <a
                          key={ph.id}
                          href={fileSrc(ph.path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 dark:border-white/10 dark:bg-white/[0.03]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={fileSrc(ph.path)}
                            alt={`รูปรถ ${pix + 1}`}
                            className="h-36 w-full object-contain object-center hover:opacity-95"
                          />
                          <span className="sr-only">เปิดรูปเต็ม {pix + 1}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {data.endedAt ? null : (
        <Link
          href={`/dashboard/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}/edit`}
          className="mt-6 block w-full rounded-lg bg-brand py-2.5 text-center text-sm font-semibold text-brand-foreground hover:bg-brand-hover"
        >
          แก้ไขข้อมูล
        </Link>
      )}
    </div>
  );
}
