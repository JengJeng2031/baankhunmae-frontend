import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerBackendUrl } from "@/lib/server-backend";
import { RenterEditForm } from "./renter-edit-form";

type Props = { params: Promise<{ id: string; rentalId: string }> };

export default async function RenterEditPage({ params }: Props) {
  const { id: roomId, rentalId } = await params;
  const res = await fetch(
    `${getServerBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}`,
    { cache: "no-store" },
  );
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load renter (${res.status})`);

  const data = (await res.json()) as {
    endedAt: string | null;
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
    };
    vehicles: {
      id: string;
      type: string;
      plateNumber: string;
      details?: string | null;
      stickerNumber?: string | null;
      remoteCode?: string | null;
    }[];
  };

  if (data.endedAt) {
    return (
      <div className="w-full">
        <div className="mb-2">
          <Link
            href={`/dashboard/rooms/${encodeURIComponent(roomId)}`}
            className="inline-flex items-center gap-2 rounded-md px-1 py-1 text-sm font-medium text-brand hover:text-brand-hover"
          >
            <i className="fa-solid fa-angle-left" aria-hidden="true" />
            <span>กลับหน้าห้อง</span>
          </Link>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <p className="font-semibold">แก้ไขไม่ได้</p>
          <p className="mt-2 text-amber-800/90 dark:text-amber-200/90">
            รายการเช่านี้สิ้นสุดแล้ว (ลบออกจากห้องเมื่อ{" "}
            {new Date(data.endedAt).toLocaleString("th-TH", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
            ) — ระบบจึงไม่เปิดฟอร์มแก้ไข
          </p>
          <Link
            href={`/dashboard/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}`}
            className="mt-4 inline-block text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-hover"
          >
            ดูข้อมูลผู้เช่า (อ่านอย่างเดียว)
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-2">
        <Link
          href={`/dashboard/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}`}
          className="inline-flex items-center gap-2 rounded-md px-1 py-1 text-sm font-medium text-brand hover:text-brand-hover"
        >
          <i className="fa-solid fa-angle-left" aria-hidden="true" />
          <span>กลับ</span>
        </Link>
      </div>
      <h1 className="text-2xl font-semibold text-foreground">แก้ไขข้อมูลผู้เช่า</h1>
      <RenterEditForm
        roomId={roomId}
        rentalId={rentalId}
        initial={{
          ...data.renter,
          title: data.renter.title as "นาย" | "นางสาว" | "นาง",
        }}
        initialVehicles={data.vehicles}
      />
    </div>
  );
}
