"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";

const MAX_VEHICLE_PHOTOS = 10;
const MAX_VEHICLE_PHOTO_MB = 5;
const MAX_VEHICLE_PHOTO_BYTES = MAX_VEHICLE_PHOTO_MB * 1024 * 1024;

type TitleTh = "นาย" | "นางสาว" | "นาง";
type VehicleType = "car" | "motorcycle";

type VehicleEditRow = {
  id?: string;
  type: VehicleType;
  plateNumber: string;
  vehicleDetails: string;
  stickerNumber: string;
  remoteCode: string;
};

type Initial = {
  title: TitleTh | string;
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

type ApiVehicle = {
  id: string;
  type: string;
  plateNumber: string;
  details?: string | null;
  stickerNumber?: string | null;
  remoteCode?: string | null;
};

type Props = {
  roomId: string;
  rentalId: string;
  initial: Initial;
  initialVehicles: ApiVehicle[];
};

function toVehicleType(t: string): VehicleType {
  return t === "motorcycle" ? "motorcycle" : "car";
}

function apiVehicleToRow(v: ApiVehicle): VehicleEditRow {
  return {
    id: v.id,
    type: toVehicleType(v.type),
    plateNumber: v.plateNumber ?? "",
    vehicleDetails: v.details ?? "",
    stickerNumber: v.stickerNumber ?? "",
    remoteCode: v.remoteCode ?? "",
  };
}

function emptyVehicleRow(): VehicleEditRow {
  return {
    type: "car",
    plateNumber: "",
    vehicleDetails: "",
    stickerNumber: "",
    remoteCode: "",
  };
}

function toIsoBirth(i: Initial) {
  return `${String(i.birthYear).padStart(4, "0")}-${String(i.birthMonth).padStart(2, "0")}-${String(i.birthDay).padStart(2, "0")}`;
}

function normalizeTitle(t: string): TitleTh {
  if (t === "นางสาว" || t === "นาง") return t;
  return "นาย";
}

export function RenterEditForm({
  roomId,
  rentalId,
  initial,
  initialVehicles,
}: Props) {
  const router = useRouter();
  const maxBirthIso = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const [title, setTitle] = useState<TitleTh>(normalizeTitle(initial.title));
  const [firstName, setFirstName] = useState(initial.firstName);
  const [lastName, setLastName] = useState(initial.lastName);
  const [nickname, setNickname] = useState(initial.nickname ?? "");
  const [phone, setPhone] = useState(initial.phone);
  const [nationalId, setNationalId] = useState(initial.nationalId);
  const [birthDate, setBirthDate] = useState(toIsoBirth(initial));
  const [nationality, setNationality] = useState(initial.nationality);
  const [addressLine, setAddressLine] = useState(initial.addressLine);
  const [subdistrict, setSubdistrict] = useState(initial.subdistrict);
  const [district, setDistrict] = useState(initial.district);
  const [province, setProvince] = useState(initial.province);
  const [postalCode, setPostalCode] = useState(initial.postalCode);

  const firstVehicle = initialVehicles[0];
  const [vehicle1Type, setVehicle1Type] = useState<VehicleType>(() =>
    firstVehicle ? toVehicleType(firstVehicle.type) : "car",
  );
  const [plateNumber, setPlateNumber] = useState(
    () => firstVehicle?.plateNumber ?? "",
  );
  const [vehicleDetails, setVehicleDetails] = useState(
    () => firstVehicle?.details ?? "",
  );
  const [stickerNumber, setStickerNumber] = useState(
    () => firstVehicle?.stickerNumber ?? "",
  );
  const [remoteCode, setRemoteCode] = useState(
    () => firstVehicle?.remoteCode ?? "",
  );
  const [vehicle1Id] = useState<string | undefined>(() => firstVehicle?.id);

  const [extraVehicles, setExtraVehicles] = useState<VehicleEditRow[]>(() =>
    initialVehicles.slice(1).map(apiVehicleToRow),
  );

  function addVehicleBlock() {
    setExtraVehicles((prev) => [...prev, emptyVehicleRow()]);
    setExtraVehicleImages((prev) => [...prev, []]);
  }

  function updateVehicleBlock(
    index: number,
    key: keyof VehicleEditRow,
    value: string,
  ) {
    setExtraVehicles((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [key]: value } : v)),
    );
  }

  function removeVehicleBlock(index: number) {
    setExtraVehicles((prev) => prev.filter((_, i) => i !== index));
    setExtraVehicleImages((prev) => prev.filter((_, i) => i !== index));
  }

  const vehicle1PhotoInputRef = useRef<HTMLInputElement | null>(null);

  const [vehicle1Images, setVehicle1Images] = useState<File[]>([]);
  const [extraVehicleImages, setExtraVehicleImages] = useState<File[][]>(() =>
    initialVehicles.slice(1).map(() => []),
  );
  const [uploadError, setUploadError] = useState<string | null>(null);

  const vehicle1PreviewUrls = useMemo(
    () => vehicle1Images.map((f) => URL.createObjectURL(f)),
    [vehicle1Images],
  );
  const extraVehiclePreviewUrls = useMemo(
    () =>
      extraVehicleImages.map((files) =>
        files.map((f) => URL.createObjectURL(f)),
      ),
    [extraVehicleImages],
  );

  useEffect(() => {
    return () => {
      vehicle1PreviewUrls.forEach((u) => URL.revokeObjectURL(u));
      extraVehiclePreviewUrls.flat().forEach((u) => URL.revokeObjectURL(u));
    };
  }, [vehicle1PreviewUrls, extraVehiclePreviewUrls]);

  function validateAndMergeImageFiles(existing: File[], incoming: File[]) {
    if (!incoming.length) return existing;
    if (existing.length + incoming.length > MAX_VEHICLE_PHOTOS) {
      setUploadError(`อัปโหลดได้สูงสุด ${MAX_VEHICLE_PHOTOS} รูปต่อคัน`);
      return existing;
    }
    const tooLarge = incoming.find((f) => f.size > MAX_VEHICLE_PHOTO_BYTES);
    if (tooLarge) {
      setUploadError(
        `ไฟล์ "${tooLarge.name}" ใหญ่เกินไป (เกิน ${MAX_VEHICLE_PHOTO_MB}MB/รูป)`,
      );
      return existing;
    }
    setUploadError(null);
    return [...existing, ...incoming];
  }

  function addVehicle1Files(files: File[]) {
    setVehicle1Images((prev) => validateAndMergeImageFiles(prev, files));
  }

  function clearVehicle1Files() {
    setVehicle1Images([]);
    setUploadError(null);
  }

  function removeVehicle1File(index: number) {
    setVehicle1Images((prev) => prev.filter((_, i) => i !== index));
  }

  function addExtraVehicleFiles(extraIndex: number, files: File[]) {
    setExtraVehicleImages((prev) =>
      prev.map((row, i) =>
        i === extraIndex ? validateAndMergeImageFiles(row, files) : row,
      ),
    );
  }

  function clearExtraVehicleFiles(extraIndex: number) {
    setExtraVehicleImages((prev) =>
      prev.map((row, i) => (i === extraIndex ? [] : row)),
    );
    setUploadError(null);
  }

  function removeExtraVehicleFile(extraIndex: number, fileIndex: number) {
    setExtraVehicleImages((prev) =>
      prev.map((row, i) =>
        i === extraIndex ? row.filter((_, fi) => fi !== fileIndex) : row,
      ),
    );
  }

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setOk(false);

    try {
      setUploadError(null);
      const [yStr, moStr, daStr] = birthDate.split("-");
      const y = Number(yStr);
      const mo = Number(moStr);
      const da = Number(daStr);
      if (
        !Number.isFinite(y) ||
        !Number.isFinite(mo) ||
        !Number.isFinite(da)
      ) {
        throw new Error("เลือกวันเกิดไม่ถูกต้อง");
      }

      const body: Record<string, unknown> = {
        title,
        firstName,
        lastName,
        phone: phone.trim(),
        nationalId: nationalId.replace(/\D/g, ""),
        birthDay: da,
        birthMonth: mo,
        birthYear: y,
        addressLine,
        subdistrict,
        district,
        province,
        postalCode: postalCode.replace(/\D/g, ""),
      };
      body.nickname = nickname.trim();
      body.nationality = nationality.trim() || "ไม่ระบุ";

      const vehiclesPayload: {
        id?: string;
        type: VehicleType;
        plateNumber: string;
        vehicleDetails: string;
        stickerNumber: string;
        remoteCode: string;
      }[] = [];
      const photoSlots: File[][] = [];
      if (plateNumber.trim()) {
        vehiclesPayload.push({
          ...(vehicle1Id ? { id: vehicle1Id } : {}),
          type: vehicle1Type,
          plateNumber: plateNumber.trim(),
          vehicleDetails: vehicleDetails.trim(),
          stickerNumber: stickerNumber.trim(),
          remoteCode: remoteCode.trim(),
        });
        photoSlots.push(vehicle1Images);
      }
      for (let i = 0; i < extraVehicles.length; i++) {
        const v = extraVehicles[i]!;
        if (!v.plateNumber.trim()) continue;
        vehiclesPayload.push({
          ...(v.id ? { id: v.id } : {}),
          type: v.type,
          plateNumber: v.plateNumber.trim(),
          vehicleDetails: v.vehicleDetails.trim(),
          stickerNumber: v.stickerNumber.trim(),
          remoteCode: v.remoteCode.trim(),
        });
        photoSlots.push(extraVehicleImages[i] ?? []);
      }
      body.vehicles = vehiclesPayload;

      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}/renter`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...clientAuthHeaders(),
          },
          body: JSON.stringify(body),
        },
      );

      if (!res.ok) {
        const parsed = await res.json().catch(() => null);
        const detail =
          typeof parsed?.message === "string"
            ? parsed.message
            : Array.isArray(parsed?.message)
              ? parsed.message.join(", ")
              : `บันทึกไม่สำเร็จ (${res.status})`;
        throw new Error(detail);
      }

      const saved = (await res.json()) as {
        vehicleIdsInOrder?: string[];
      };
      const ids = saved.vehicleIdsInOrder;
      const pendingPhotos = photoSlots.some((b) => b.length > 0);
      if (pendingPhotos) {
        if (
          !ids ||
          ids.length !== photoSlots.length ||
          ids.length !== vehiclesPayload.length
        ) {
          throw new Error(
            "บันทึกข้อมูลแล้วแต่ส่งรูปรถไม่ได้ (จับคู่คันรถไม่ตรง) — ลองบันทึกอีกครั้งหรือรีเฟรชหน้า",
          );
        }
        for (let i = 0; i < ids.length; i++) {
          const batch = photoSlots[i]!;
          if (!batch.length) continue;
          const fd = new FormData();
          for (const file of batch) fd.append("files", file);
          const up = await fetch(
            `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}/vehicles/${encodeURIComponent(ids[i]!)}/photos`,
            { method: "POST", headers: { ...clientAuthHeaders() }, body: fd },
          );
          if (!up.ok) {
            const pu = await up.json().catch(() => null);
            const msg =
              typeof pu?.message === "string"
                ? pu.message
                : Array.isArray(pu?.message)
                  ? pu.message.join(", ")
                  : `อัปโหลดรูปรถไม่สำเร็จ (${up.status})`;
            throw new Error(msg);
          }
        }
      }

      setVehicle1Images([]);
      setExtraVehicleImages((prev) => prev.map(() => []));
      setOk(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="renter-form mt-6 space-y-6">
        <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-950">
          <h2 className="border-b border-neutral-200 pb-2 text-base font-semibold text-foreground dark:border-white/10">
            ข้อมูลหลัก
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-foreground">
                ชื่อจริง
              </label>
              <div className="mt-2 flex gap-2">
                <select
                  aria-label="คำนำหน้า"
                  className="w-[5.25rem] shrink-0 rounded-lg border border-neutral-300 bg-white px-1.5 py-1.5 text-xs text-foreground dark:border-white/10 dark:bg-neutral-900 sm:w-24 sm:py-2"
                  value={title}
                  onChange={(e) => setTitle(e.target.value as TitleTh)}
                >
                  <option value="นาย">นาย</option>
                  <option value="นางสาว">นางสาว</option>
                  <option value="นาง">นาง</option>
                </select>
                <input
                  className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="ชื่อจริง"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                นามสกุล
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                สัญชาติ
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                ชื่อเล่น
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                เบอร์โทรศัพท์
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                inputMode="numeric"
                placeholder="0815578945"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, ""))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                หมายเลขบัตรประชาชน
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                inputMode="numeric"
                value={nationalId}
                onChange={(e) =>
                  setNationalId(e.target.value.replace(/[^\d]/g, "").slice(0, 13))
                }
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-foreground">
                วันเกิด (ค.ศ.) — เลือกจากปฏิทิน
              </label>
              <p className="mt-1 text-xs text-foreground/60">
                แตะหรือคลิกช่องวันที่เพื่อเปิดปฏิทินของเบราว์เซอร์
              </p>
              <div className="relative mt-2 max-w-xs">
                <input
                  className="renter-date-input w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-10 pr-3 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                  type="date"
                  value={birthDate}
                  min="1900-01-01"
                  max={maxBirthIso}
                  onChange={(e) => setBirthDate(e.target.value)}
                  required
                />
                <span
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50"
                  aria-hidden
                >
                  <i className="fa-solid fa-calendar-days" />
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-foreground">
                ที่อยู่ตามสำเนาทะเบียนบ้าน
              </label>
              <p className="mt-1 text-xs text-foreground/55">
                กรอก{" "}
                <span className="font-medium text-foreground/70">
                  ตำบล / แขวง
                </span>{" "}
                และ{" "}
                <span className="font-medium text-foreground/70">
                  อำเภอ / เขต
                </span>{" "}
                แยกช่องด้านล่าง — ตำบล = เขตเล็ก (กทม. = แขวง), อำเภอ = เขตใหญ่กว่า
                (กทม. = เขต)
              </p>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                placeholder="เลขที่ ซอย ถนน อาคาร ห้องเลขที่ หรือ หมู่บ้าน"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground">
                ตำบล / แขวง
              </label>
              <p className="mt-1 text-[11px] text-foreground/45">
                ชื่อตำบล (ต่างจังหวัด) หรือชื่อแขวง (กรุงเทพฯ)
              </p>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                placeholder="เช่น บางนา · คลองตันเหนือ"
                value={subdistrict}
                onChange={(e) => setSubdistrict(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground">
                อำเภอ / เขต
              </label>
              <p className="mt-1 text-[11px] text-foreground/45">
                ชื่ออำเภอ (ต่างจังหวัด) หรือชื่อเขต (กรุงเทพฯ)
              </p>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                placeholder="เช่น บางนา · วัฒนา"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground">
                จังหวัด
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground">
                รหัสไปรษณีย์
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                inputMode="numeric"
                value={postalCode}
                onChange={(e) =>
                  setPostalCode(e.target.value.replace(/[^\d]/g, "").slice(0, 5))
                }
                required
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-950">
          <h2 className="border-b border-neutral-200 pb-2 text-base font-semibold text-foreground dark:border-white/10">
            ข้อมูลเพิ่มเติม
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-foreground">
                  ยานพาหนะที่นำมาใช้
                </p>
                <button
                  type="button"
                  onClick={addVehicleBlock}
                  className="inline-flex items-center gap-2 rounded-md bg-neutral-200 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
                >
                  <i className="fa-solid fa-plus" aria-hidden="true" />
                  เพิ่มยานพาหนะ
                </button>
              </div>
              <p className="text-xs text-foreground/60">
                ไม่บังคับ — เว้นทะเบียนคันที่ 1 ว่างได้หากไม่มีรถ เพิ่มรูปได้ต่อคัน (สูงสุด{" "}
                {MAX_VEHICLE_PHOTOS} รูป, ไม่เกิน {MAX_VEHICLE_PHOTO_MB}MB/รูป) จะส่งหลังบันทึกข้อความแล้ว
              </p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground">
                ยานพาหนะที่นำมาใช้ (คันที่ 1)
              </label>
              <select
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={vehicle1Type}
                onChange={(e) =>
                  setVehicle1Type(e.target.value as VehicleType)
                }
              >
                <option value="car">รถยนต์</option>
                <option value="motorcycle">มอเตอร์ไซต์</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                ทะเบียนรถ
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                รายละเอียดรถ
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={vehicleDetails}
                onChange={(e) => setVehicleDetails(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                เลขสติ๊กเกอร์รถ
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={stickerNumber}
                onChange={(e) => setStickerNumber(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground">
                รหัสรีโมท
              </label>
              <input
                className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                value={remoteCode}
                onChange={(e) => setRemoteCode(e.target.value)}
              />
            </div>

            <div
              className="sm:col-span-2 rounded-lg border border-dashed border-neutral-300 p-3 dark:border-white/15"
              onDragOver={(ev) => ev.preventDefault()}
              onDrop={(ev) => {
                ev.preventDefault();
                addVehicle1Files(Array.from(ev.dataTransfer.files));
              }}
            >
              <label className="block text-sm font-semibold text-foreground">
                แนบรูปยานพาหนะคันที่ 1 (หลายรูป)
              </label>
              <p className="mt-1 text-xs text-foreground/60">
                เลือกหรือลากไฟล์ลงในกรอบ (เมื่อมีทะเบียนคันที่ 1) — ระบบอัปโหลดหลังจากกดบันทึก
              </p>
              <input
                ref={vehicle1PhotoInputRef}
                className="hidden"
                type="file"
                accept="image/*"
                multiple
                onChange={(ev) =>
                  addVehicle1Files(
                    Array.from(ev.currentTarget.files ?? []),
                  )
                }
              />
              <div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => vehicle1PhotoInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-md bg-brand px-3 py-2 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
                  >
                    <i className="fa-solid fa-image" aria-hidden="true" />
                    เลือกรูปภาพ
                  </button>
                  <span className="text-xs text-foreground/60">
                    หรือ Drag &amp; Drop
                  </span>
                </div>
              </div>
              {vehicle1Images.length > 0 ? (
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-xs text-foreground/60">
                    เลือกแล้ว {vehicle1Images.length} รูป (จะอัปโหลดตอนบันทึก)
                  </p>
                  <button
                    type="button"
                    onClick={clearVehicle1Files}
                    className="text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    ลบทั้งหมด
                  </button>
                </div>
              ) : null}
              {vehicle1PreviewUrls.length > 0 ? (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {vehicle1PreviewUrls.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative">
                      <img
                        src={url}
                        alt={`ตัวอย่างรถ ${idx + 1}`}
                        className="h-20 w-full rounded-md object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeVehicle1File(idx)}
                        className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-black"
                      >
                        ลบ
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {extraVehicles.map((v, idx) => (
              <div
                key={v.id ?? `vehicle-extra-${idx}`}
                className="sm:col-span-2 rounded-lg border border-neutral-200 p-3 dark:border-white/10"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">
                    ยานพาหนะคันที่ {idx + 2}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeVehicleBlock(idx)}
                    className="text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    ลบคันนี้
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-semibold text-foreground">
                      ประเภทยานพาหนะ
                    </label>
                    <select
                      className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                      value={v.type}
                      onChange={(e) =>
                        updateVehicleBlock(idx, "type", e.target.value)
                      }
                    >
                      <option value="car">รถยนต์</option>
                      <option value="motorcycle">มอเตอร์ไซต์</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground">
                      ทะเบียนรถ
                    </label>
                    <input
                      className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                      value={v.plateNumber}
                      onChange={(e) =>
                        updateVehicleBlock(idx, "plateNumber", e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground">
                      รายละเอียดรถ
                    </label>
                    <input
                      className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                      value={v.vehicleDetails}
                      onChange={(e) =>
                        updateVehicleBlock(
                          idx,
                          "vehicleDetails",
                          e.target.value,
                        )
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground">
                      เลขสติ๊กเกอร์รถ
                    </label>
                    <input
                      className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                      value={v.stickerNumber}
                      onChange={(e) =>
                        updateVehicleBlock(idx, "stickerNumber", e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground">
                      รหัสรีโมท
                    </label>
                    <input
                      className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                      value={v.remoteCode}
                      onChange={(e) =>
                        updateVehicleBlock(idx, "remoteCode", e.target.value)
                      }
                    />
                  </div>

                  <div
                    className="sm:col-span-2 rounded-lg border border-dashed border-neutral-300 p-3 dark:border-white/15"
                    onDragOver={(ev) => ev.preventDefault()}
                    onDrop={(ev) => {
                      ev.preventDefault();
                      addExtraVehicleFiles(
                        idx,
                        Array.from(ev.dataTransfer.files),
                      );
                    }}
                  >
                    <label className="block text-sm font-semibold text-foreground">
                      แนบรูปยานพาหนะ (คันที่ {idx + 2})
                    </label>
                    <p className="mt-1 text-xs text-foreground/60">
                      อัปโหลดหลังกดบันทึก — ต้องมีทะเบียนรถในคันนี้
                    </p>
                    <input
                      className="mt-2 block w-full text-sm text-foreground"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(ev) =>
                        addExtraVehicleFiles(
                          idx,
                          Array.from(ev.currentTarget.files ?? []),
                        )
                      }
                    />
                    {(extraVehicleImages[idx]?.length ?? 0) > 0 ? (
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-xs text-foreground/60">
                          เลือกแล้ว {extraVehicleImages[idx]!.length} รูป
                        </p>
                        <button
                          type="button"
                          onClick={() => clearExtraVehicleFiles(idx)}
                          className="text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          ลบทั้งหมด
                        </button>
                      </div>
                    ) : null}
                    {(extraVehiclePreviewUrls[idx]?.length ?? 0) > 0 ? (
                      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {extraVehiclePreviewUrls[idx]!.map((url, fidx) => (
                          <div key={`${url}-${fidx}`} className="relative">
                            <img
                              src={url}
                              alt={`ตัวอย่าง ${fidx + 1}`}
                              className="h-20 w-full rounded-md object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeExtraVehicleFile(idx, fidx)}
                              className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-black"
                            >
                              ลบ
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {uploadError ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            {uploadError}
          </p>
        ) : null}

        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </p>
        ) : null}
        {ok ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            บันทึกแล้ว
          </p>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-60"
        >
          {saving ? "กำลังบันทึก..." : "บันทึกข้อมูลผู้เช่า"}
        </button>
      </form>
      <style jsx>{`
        .renter-form :is(input, select, textarea) {
          transition:
            box-shadow 260ms ease,
            border-color 260ms ease,
            background-color 260ms ease;
        }

        .renter-form :is(input, select, textarea):focus-visible {
          border-color: rgba(63, 156, 55, 0.75);
          box-shadow:
            0 0 0 1px rgba(63, 156, 55, 0.5),
            0 0 0 8px rgba(63, 156, 55, 0.14);
          outline: none;
        }
      `}</style>
    </>
  );
}
