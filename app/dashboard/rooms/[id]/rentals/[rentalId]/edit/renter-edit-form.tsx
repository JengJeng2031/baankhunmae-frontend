"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";
import {
  EditableImageSection,
  type StoredImage,
} from "./editable-image-section";

const MAX_DOCUMENT_PHOTOS = 10;
const MAX_DOCUMENT_MB = 5;
const MAX_DOCUMENT_BYTES = MAX_DOCUMENT_MB * 1024 * 1024;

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
  photoImages?: StoredImage[];
};

type LeaseTermMonths = 6 | 12 | 24;

type Props = {
  roomId: string;
  rentalId: string;
  initialStartedAt: string;
  initialLeaseTermMonths: number;
  initial: Initial;
  initialDocuments: StoredImage[];
  initialVehicles: ApiVehicle[];
};

function rentalApiBase(roomId: string, rentalId: string) {
  return `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals/${encodeURIComponent(rentalId)}`;
}

async function readApiError(res: Response, fallback: string): Promise<string> {
  const parsed = await res.json().catch(() => null);
  if (typeof parsed?.message === "string") return parsed.message;
  if (Array.isArray(parsed?.message)) return parsed.message.join(", ");
  return `${fallback} (${res.status})`;
}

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

function toIsoDateFromApi(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

function formatThaiDateFromIsoDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** สอดคล้อง backend leaseExpectedEndAtIso */
function leaseEndIsoFromStart(isoDate: string, leaseTermMonths: number): string {
  const d = new Date(`${isoDate}T12:00:00.000Z`);
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + leaseTermMonths);
  if (d.getUTCDate() !== day) {
    d.setUTCDate(0);
  }
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

function normalizeLeaseTermMonths(m: number): LeaseTermMonths {
  if (m === 6 || m === 24) return m;
  return 12;
}

function normalizeTitle(t: string): TitleTh {
  if (t === "นางสาว" || t === "นาง") return t;
  return "นาย";
}

export function RenterEditForm({
  roomId,
  rentalId,
  initialStartedAt,
  initialLeaseTermMonths,
  initial,
  initialDocuments,
  initialVehicles,
}: Props) {
  const router = useRouter();
  const maxBirthIso = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const { minMoveInIso, maxMoveInIso } = useMemo(() => {
    const min = new Date();
    min.setFullYear(min.getFullYear() - 10);
    const max = new Date();
    max.setFullYear(max.getFullYear() + 2);
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { minMoveInIso: fmt(min), maxMoveInIso: fmt(max) };
  }, []);

  const [moveInDate, setMoveInDate] = useState(() =>
    toIsoDateFromApi(initialStartedAt),
  );
  const [leaseTermMonths, setLeaseTermMonths] = useState<LeaseTermMonths>(() =>
    normalizeLeaseTermMonths(initialLeaseTermMonths),
  );
  const leaseEndPreview = useMemo(
    () =>
      moveInDate
        ? formatThaiDateFromIsoDate(
            leaseEndIsoFromStart(moveInDate, leaseTermMonths),
          )
        : "—",
    [moveInDate, leaseTermMonths],
  );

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
    setExistingExtraVehiclePhotos((prev) => [...prev, []]);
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
    setExistingExtraVehiclePhotos((prev) => prev.filter((_, i) => i !== index));
  }

  const idCardInputRef = useRef<HTMLInputElement | null>(null);
  const vehicle1PhotoInputRef = useRef<HTMLInputElement | null>(null);

  const [existingDocuments, setExistingDocuments] =
    useState<StoredImage[]>(initialDocuments);
  const [existingVehicle1Photos, setExistingVehicle1Photos] = useState<
    StoredImage[]
  >(() => firstVehicle?.photoImages ?? []);
  const [existingExtraVehiclePhotos, setExistingExtraVehiclePhotos] = useState<
    StoredImage[][]
  >(() => initialVehicles.slice(1).map((v) => v.photoImages ?? []));

  const [idCardImages, setIdCardImages] = useState<File[]>([]);
  const [vehicle1Images, setVehicle1Images] = useState<File[]>([]);
  const [extraVehicleImages, setExtraVehicleImages] = useState<File[][]>(() =>
    initialVehicles.slice(1).map(() => []),
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);

  useEffect(() => {
    setMoveInDate(toIsoDateFromApi(initialStartedAt));
    setLeaseTermMonths(normalizeLeaseTermMonths(initialLeaseTermMonths));
  }, [initialStartedAt, initialLeaseTermMonths]);

  useEffect(() => {
    setExistingDocuments(initialDocuments);
    setExistingVehicle1Photos(initialVehicles[0]?.photoImages ?? []);
    setExistingExtraVehiclePhotos(
      initialVehicles.slice(1).map((v) => v.photoImages ?? []),
    );
  }, [initialDocuments, initialVehicles]);

  function validateAndMergeImageFiles(
    max: number,
    maxBytes: number,
    maxMb: number,
    storedCount: number,
    pending: File[],
    incoming: File[],
  ) {
    if (!incoming.length) return pending;
    if (storedCount + pending.length + incoming.length > max) {
      setUploadError(`อัปโหลดได้สูงสุด ${max} รูป (รวมรูปเดิมที่มีอยู่แล้ว)`);
      return pending;
    }
    const tooLarge = incoming.find((f) => f.size > maxBytes);
    if (tooLarge) {
      setUploadError(
        `ไฟล์ "${tooLarge.name}" ใหญ่เกินไป (เกิน ${maxMb}MB/รูป)`,
      );
      return pending;
    }
    setUploadError(null);
    return [...pending, ...incoming];
  }

  async function deleteDocumentImage(documentId: string) {
    setDeletingImageId(documentId);
    setUploadError(null);
    try {
      const res = await fetch(
        `${rentalApiBase(roomId, rentalId)}/renter/documents/${encodeURIComponent(documentId)}`,
        { method: "DELETE", headers: { ...clientAuthHeaders() } },
      );
      if (!res.ok) {
        throw new Error(await readApiError(res, "ลบเอกสารไม่สำเร็จ"));
      }
      setExistingDocuments((prev) => prev.filter((d) => d.id !== documentId));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "ลบเอกสารไม่สำเร็จ");
    } finally {
      setDeletingImageId(null);
    }
  }

  async function deleteVehicleImage(vehicleId: string, photoId: string) {
    setDeletingImageId(photoId);
    setUploadError(null);
    try {
      const res = await fetch(
        `${rentalApiBase(roomId, rentalId)}/vehicles/${encodeURIComponent(vehicleId)}/photos/${encodeURIComponent(photoId)}`,
        { method: "DELETE", headers: { ...clientAuthHeaders() } },
      );
      if (!res.ok) {
        throw new Error(await readApiError(res, "ลบรูปรถไม่สำเร็จ"));
      }
      if (vehicleId === vehicle1Id) {
        setExistingVehicle1Photos((prev) =>
          prev.filter((p) => p.id !== photoId),
        );
      } else {
        setExistingExtraVehiclePhotos((prev) =>
          prev.map((row, i) => {
            const vid = extraVehicles[i]?.id;
            return vid === vehicleId
              ? row.filter((p) => p.id !== photoId)
              : row;
          }),
        );
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "ลบรูปรถไม่สำเร็จ");
    } finally {
      setDeletingImageId(null);
    }
  }

  function addIdCardFiles(files: File[]) {
    setIdCardImages((prev) =>
      validateAndMergeImageFiles(
        MAX_DOCUMENT_PHOTOS,
        MAX_DOCUMENT_BYTES,
        MAX_DOCUMENT_MB,
        existingDocuments.length,
        prev,
        files,
      ),
    );
  }

  function clearIdCardFiles() {
    setIdCardImages([]);
    setUploadError(null);
  }

  function removeIdCardFile(index: number) {
    setIdCardImages((prev) => prev.filter((_, i) => i !== index));
  }

  function addVehicle1Files(files: File[]) {
    setVehicle1Images((prev) =>
      validateAndMergeImageFiles(
        MAX_VEHICLE_PHOTOS,
        MAX_VEHICLE_PHOTO_BYTES,
        MAX_VEHICLE_PHOTO_MB,
        existingVehicle1Photos.length,
        prev,
        files,
      ),
    );
  }

  function clearVehicle1Files() {
    setVehicle1Images([]);
    setUploadError(null);
  }

  function removeVehicle1File(index: number) {
    setVehicle1Images((prev) => prev.filter((_, i) => i !== index));
  }

  function addExtraVehicleFiles(extraIndex: number, files: File[]) {
    const stored = existingExtraVehiclePhotos[extraIndex]?.length ?? 0;
    setExtraVehicleImages((prev) =>
      prev.map((row, i) =>
        i === extraIndex
          ? validateAndMergeImageFiles(
              MAX_VEHICLE_PHOTOS,
              MAX_VEHICLE_PHOTO_BYTES,
              MAX_VEHICLE_PHOTO_MB,
              stored,
              row,
              files,
            )
          : row,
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
      if (moveInDate.trim()) {
        body.startedAt = moveInDate.trim();
      }
      body.leaseTermMonths = leaseTermMonths;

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

      const res = await fetch(`${rentalApiBase(roomId, rentalId)}/renter`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...clientAuthHeaders(),
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error(await readApiError(res, "บันทึกไม่สำเร็จ"));
      }

      const saved = (await res.json()) as {
        vehicleIdsInOrder?: string[];
      };
      const ids = saved.vehicleIdsInOrder;
      if (idCardImages.length > 0) {
        const fd = new FormData();
        for (const file of idCardImages) fd.append("files", file);
        const docUp = await fetch(
          `${rentalApiBase(roomId, rentalId)}/renter/documents`,
          { method: "POST", headers: { ...clientAuthHeaders() }, body: fd },
        );
        if (!docUp.ok) {
          throw new Error(await readApiError(docUp, "อัปโหลดเอกสารไม่สำเร็จ"));
        }
      }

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
            `${rentalApiBase(roomId, rentalId)}/vehicles/${encodeURIComponent(ids[i]!)}/photos`,
            { method: "POST", headers: { ...clientAuthHeaders() }, body: fd },
          );
          if (!up.ok) {
            throw new Error(await readApiError(up, "อัปโหลดรูปรถไม่สำเร็จ"));
          }
        }
      }

      setIdCardImages([]);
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

          <EditableImageSection
            title="รูปบัตรประชาชน / หลักฐาน"
            hint="ลบรูปเดิมได้ทันที · รูปใหม่จะอัปโหลดเมื่อกดบันทึก"
            existing={existingDocuments}
            newFiles={idCardImages}
            maxFiles={MAX_DOCUMENT_PHOTOS}
            maxMb={MAX_DOCUMENT_MB}
            deletingId={deletingImageId}
            onDeleteExisting={deleteDocumentImage}
            onAddFiles={addIdCardFiles}
            onRemoveNewFile={removeIdCardFile}
            onClearNewFiles={clearIdCardFiles}
            fileInputRef={idCardInputRef}
          />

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

        <section className="space-y-4 rounded-xl border border-brand/25 bg-brand-muted/30 p-4 dark:border-brand/35 dark:bg-brand/10">
          <h2 className="border-b border-brand/20 pb-2 text-base font-semibold text-foreground dark:border-brand/30">
            ข้อมูลสัญญาเช่า
          </h2>
          <p className="text-xs leading-relaxed text-foreground/60">
            วันที่เริ่มเข้าพักและระยะสัญญาจะไปแสดงในสัญญาเช่า ใบเสร็จ
            และวันสิ้นสุดโดยประมาณ
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-foreground">
                วันที่เริ่มเข้าพัก (ค.ศ.)
              </label>
              <div className="relative mt-2 max-w-xs">
                <input
                  className="renter-date-input w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-10 pr-3 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
                  type="date"
                  value={moveInDate}
                  min={minMoveInIso}
                  max={maxMoveInIso}
                  onChange={(e) => setMoveInDate(e.target.value)}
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
            <div className="text-sm text-foreground/75">
              <p className="font-semibold text-foreground">วันสิ้นสุดโดยประมาณ</p>
              <p className="mt-2 tabular-nums">{leaseEndPreview}</p>
              <p className="mt-1 text-xs text-foreground/50">
                อัปเดตอัตโนมัติเมื่อเปลี่ยนวันเข้าพักหรือระยะสัญญา
              </p>
            </div>
            <div className="sm:col-span-2">
              <span className="block text-sm font-semibold text-foreground">
                ระยะสัญญาเช่า
              </span>
              <p className="mt-1 text-[11px] text-foreground/50">
                เลือก 6 / 12 / 24 เดือน — ใช้ในสัญญาเช่าและข้อต่อสัญญา
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {([6, 12, 24] as const).map((m) => (
                  <label
                    key={m}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      leaseTermMonths === m
                        ? "border-brand bg-brand/15 text-foreground dark:bg-brand/25"
                        : "border-neutral-200 bg-white text-foreground/80 hover:border-brand/40 dark:border-white/15 dark:bg-neutral-900"
                    }`}
                  >
                    <input
                      type="radio"
                      name="leaseTermMonths"
                      className="accent-brand"
                      checked={leaseTermMonths === m}
                      onChange={() => setLeaseTermMonths(m)}
                    />
                    {m} เดือน
                  </label>
                ))}
              </div>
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

            {plateNumber.trim() ? (
              <div className="sm:col-span-2">
                <EditableImageSection
                  title="รูปยานพาหนะคันที่ 1"
                  hint="ลบรูปเดิมได้ทันที · รูปใหม่จะอัปโหลดเมื่อกดบันทึก (ต้องมีทะเบียนรถ)"
                  existing={existingVehicle1Photos}
                  existingLabel="รูปรถที่บันทึกแล้ว"
                  newFiles={vehicle1Images}
                  maxFiles={MAX_VEHICLE_PHOTOS}
                  maxMb={MAX_VEHICLE_PHOTO_MB}
                  deletingId={deletingImageId}
                  onDeleteExisting={(photoId) => {
                    if (!vehicle1Id) return;
                    void deleteVehicleImage(vehicle1Id, photoId);
                  }}
                  onAddFiles={addVehicle1Files}
                  onRemoveNewFile={removeVehicle1File}
                  onClearNewFiles={clearVehicle1Files}
                  fileInputRef={vehicle1PhotoInputRef}
                />
              </div>
            ) : null}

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

                  {v.plateNumber.trim() ? (
                    <div className="sm:col-span-2">
                      <EditableImageSection
                        title={`รูปยานพาหนะคันที่ ${idx + 2}`}
                        hint="ลบรูปเดิมได้ทันที · รูปใหม่จะอัปโหลดเมื่อกดบันทึก"
                        existing={existingExtraVehiclePhotos[idx] ?? []}
                        existingLabel="รูปรถที่บันทึกแล้ว"
                        newFiles={extraVehicleImages[idx] ?? []}
                        maxFiles={MAX_VEHICLE_PHOTOS}
                        maxMb={MAX_VEHICLE_PHOTO_MB}
                        deletingId={deletingImageId}
                        onDeleteExisting={(photoId) => {
                          if (!v.id) return;
                          void deleteVehicleImage(v.id, photoId);
                        }}
                        onAddFiles={(files) => addExtraVehicleFiles(idx, files)}
                        onRemoveNewFile={(fidx) =>
                          removeExtraVehicleFile(idx, fidx)
                        }
                        onClearNewFiles={() => clearExtraVehicleFiles(idx)}
                      />
                    </div>
                  ) : null}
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
