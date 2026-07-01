import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardBackLink } from "@/components/dashboard-back-link";
import { formatRoomAddressDisplay } from "@/lib/room-display";
import { fileProxySrc } from "@/lib/file-proxy-url";
import { backendFetch } from "@/lib/server-backend-fetch";
import { RenterEditForm } from "./renter-edit-form";

type Props = { params: Promise<{ id: string; rentalId: string }> };

export default async function RenterEditPage({ params }: Props) {
  const { id: roomId, rentalId } = await params;
  const res = await backendFetch(
    `/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}`,
  );
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Failed to load renter (${res.status})`);

  const data = (await res.json()) as {
    room: {
      label: string;
      buildingId: string;
      buildingCode: string;
      buildingName: string;
    };
    startedAt: string;
    leaseTermMonths: number;
    leaseExpectedEndAt: string;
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
      documentImages: { id: string; path: string }[];
    };
    vehicles: {
      id: string;
      type: string;
      plateNumber: string;
      details?: string | null;
      stickerNumber?: string | null;
      remoteCode?: string | null;
      photoImages: { id: string; path: string }[];
    }[];
  };

  const roomDisplay = formatRoomAddressDisplay(data.room.label, {
    id: data.room.buildingId,
    code: data.room.buildingCode,
  });

  if (data.endedAt) {
    return (
      <div className="w-full">
        <div className="mb-5">
          <DashboardBackLink
            href={`/dashboard/rooms/${encodeURIComponent(roomId)}`}
            label="กลับหน้าห้อง"
            destinationHint={`${data.room.buildingName} · ${roomDisplay}`}
          />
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
      <div className="mb-5">
        <DashboardBackLink
          href={`/dashboard/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}`}
          destinationHint={`${data.room.buildingName} · ${roomDisplay} — ข้อมูลผู้เข้าพัก`}
        />
      </div>
      <h1 className="text-2xl font-semibold text-foreground">แก้ไขข้อมูลผู้เช่า</h1>
      <RenterEditForm
        roomId={roomId}
        rentalId={rentalId}
        initialStartedAt={data.startedAt}
        initialLeaseTermMonths={data.leaseTermMonths}
        initial={{
          ...data.renter,
          title: data.renter.title as "นาย" | "นางสาว" | "นาง",
        }}
        initialDocuments={data.renter.documentImages.map((d) => ({
          id: d.id,
          src: fileProxySrc(d.path),
        }))}
        initialVehicles={data.vehicles.map((v) => ({
          ...v,
          photoImages: v.photoImages.map((p) => ({
            id: p.id,
            src: fileProxySrc(p.path),
          })),
        }))}
      />
    </div>
  );
}
