"use client";

import { useMemo, useRef, useState } from "react";
import { clientAuthHeaders } from "@/lib/client-auth-headers";
import { getClientBackendUrl } from "@/lib/client-backend";

type TitleTh = "นาย" | "นางสาว" | "นาง";
type VehicleType = "car" | "motorcycle";
type UploadTarget = "idCard" | "vehicle";
type VehicleForm = {
  type: VehicleType;
  plateNumber: string;
  vehicleDetails: string;
  stickerNumber: string;
  remoteCode: string;
};

type Props = { roomId: string };

function todayIsoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const MAX_FILES = 10;
const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export function RenterForm({ roomId }: Props) {
  const idCardInputRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState<TitleTh>("นาย");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nickname, setNickname] = useState("");
  const [phone, setPhone] = useState("");
  const [nationalId, setNationalId] = useState("");
  /** YYYY-MM-DD (ค.ศ.) — ใช้กับช่อง type="date" (เปิดปฏิทินของเบราว์เซอร์) */
  const [birthDate, setBirthDate] = useState("2000-01-01");
  const [nationality, setNationality] = useState("ไม่ระบุ");

  const [addressLine, setAddressLine] = useState("");
  const [subdistrict, setSubdistrict] = useState("");
  const [district, setDistrict] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const [vehicle1Type, setVehicle1Type] = useState<VehicleType>("car");
  const [plateNumber, setPlateNumber] = useState("");
  const [vehicleDetails, setVehicleDetails] = useState("");
  const [stickerNumber, setStickerNumber] = useState("");
  const [remoteCode, setRemoteCode] = useState("");
  const [extraVehicles, setExtraVehicles] = useState<VehicleForm[]>([]);

  const [idCardImages, setIdCardImages] = useState<File[]>([]);
  const [vehicle1Images, setVehicle1Images] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const idCardPreviewUrls = useMemo(
    () => idCardImages.map((f) => URL.createObjectURL(f)),
    [idCardImages],
  );
  const vehiclePreviewUrls = useMemo(
    () => vehicle1Images.map((f) => URL.createObjectURL(f)),
    [vehicle1Images],
  );

  const maxBirthIso = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }, []);

  const [moveInDate, setMoveInDate] = useState(todayIsoDate);
  const [leaseTermMonths, setLeaseTermMonths] = useState<6 | 12 | 24>(12);

  const { minMoveInIso, maxMoveInIso } = useMemo(() => {
    const min = new Date();
    min.setFullYear(min.getFullYear() - 10);
    const max = new Date();
    max.setFullYear(max.getFullYear() + 2);
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { minMoveInIso: fmt(min), maxMoveInIso: fmt(max) };
  }, []);

  function validateAndMergeFiles(existing: File[], incoming: File[]) {
    if (!incoming.length) return existing;

    if (existing.length + incoming.length > MAX_FILES) {
      setUploadError(`อัปโหลดได้สูงสุด ${MAX_FILES} รูป`);
      return existing;
    }

    const tooLarge = incoming.find((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (tooLarge) {
      setUploadError(
        `ไฟล์ "${tooLarge.name}" ใหญ่เกินไป (เกิน ${MAX_FILE_SIZE_MB}MB)`,
      );
      return existing;
    }

    setUploadError(null);
    return [...existing, ...incoming];
  }

  function addFiles(target: UploadTarget, files: File[]) {
    if (target === "idCard") {
      setIdCardImages((prev) => validateAndMergeFiles(prev, files));
      return;
    }
    setVehicle1Images((prev) => validateAndMergeFiles(prev, files));
  }

  function removeFile(target: UploadTarget, index: number) {
    if (target === "idCard") {
      setIdCardImages((prev) => prev.filter((_, i) => i !== index));
      return;
    }
    setVehicle1Images((prev) => prev.filter((_, i) => i !== index));
  }

  function clearFiles(target: UploadTarget) {
    if (target === "idCard") {
      setIdCardImages([]);
      return;
    }
    setVehicle1Images([]);
  }

  function addVehicleBlock() {
    setExtraVehicles((prev) => [
      ...prev,
      {
        type: "car",
        plateNumber: "",
        vehicleDetails: "",
        stickerNumber: "",
        remoteCode: "",
      },
    ]);
  }

  function updateVehicleBlock(
    index: number,
    key: keyof VehicleForm,
    value: string,
  ) {
    setExtraVehicles((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [key]: value } : v)),
    );
  }

  function removeVehicleBlock(index: number) {
    setExtraVehicles((prev) => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setUploadError(null);
    setOk(false);

    try {
      const fd = new FormData();
      fd.set("title", title);
      fd.set("firstName", firstName);
      fd.set("lastName", lastName);
      if (nickname.trim()) fd.set("nickname", nickname.trim());
      fd.set("phone", phone.trim());
      fd.set("nationalId", nationalId.trim());
      {
        const parts = birthDate.split("-").map(Number);
        const y = parts[0];
        const mo = parts[1];
        const da = parts[2];
        if (
          !Number.isFinite(y) ||
          !Number.isFinite(mo) ||
          !Number.isFinite(da)
        ) {
          throw new Error("กรุณาเลือกวันเกิดจากปฏิทิน");
        }
        fd.set("birthDay", String(da));
        fd.set("birthMonth", String(mo));
        fd.set("birthYear", String(y));
      }
      if (nationality.trim()) fd.set("nationality", nationality.trim());

      fd.set("addressLine", addressLine);
      fd.set("subdistrict", subdistrict);
      fd.set("district", district);
      fd.set("province", province);
      fd.set("postalCode", postalCode.trim());

      fd.set("startedAt", moveInDate);
      fd.set("leaseTermMonths", String(leaseTermMonths));

      const vehiclesPayload: VehicleForm[] = [];
      if (plateNumber.trim()) {
        vehiclesPayload.push({
          type: vehicle1Type,
          plateNumber: plateNumber.trim(),
          vehicleDetails: vehicleDetails.trim(),
          stickerNumber: stickerNumber.trim(),
          remoteCode: remoteCode.trim(),
        });
      }
      for (const v of extraVehicles) {
        if (!v.plateNumber.trim()) continue;
        vehiclesPayload.push({
          type: v.type,
          plateNumber: v.plateNumber.trim(),
          vehicleDetails: v.vehicleDetails.trim(),
          stickerNumber: v.stickerNumber.trim(),
          remoteCode: v.remoteCode.trim(),
        });
      }
      fd.set("vehiclesJson", JSON.stringify(vehiclesPayload));

      idCardImages.forEach((f) => fd.append("idCardImages", f));
      if (vehiclesPayload.length > 0) {
        vehicle1Images.forEach((f) => fd.append("vehicle1Images", f));
      }

      const res = await fetch(
        `${getClientBackendUrl()}/rooms/${encodeURIComponent(roomId)}/rentals`,
        { method: "POST", headers: { ...clientAuthHeaders() }, body: fd },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const detail =
          typeof body?.message === "string"
            ? body.message
            : Array.isArray(body?.message)
              ? body.message.join(", ")
              : `Create renter failed (${res.status})`;
        throw new Error(detail);
      }
      setOk(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create renter failed");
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
              onChange={(e) => setNationalId(e.target.value.replace(/[^\d]/g, ""))}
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
              กรอก <span className="font-medium text-foreground/70">ตำบล / แขวง</span>{" "}
              และ{" "}
              <span className="font-medium text-foreground/70">อำเภอ / เขต</span>{" "}
              แยกช่องด้านล่าง — ตำบล = เขตเล็ก (กทม. = แขวง), อำเภอ = เขตใหญ่กว่า (กทม. =
              เขต)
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
              onChange={(e) => setPostalCode(e.target.value.replace(/[^\d]/g, ""))}
              required
            />
          </div>
        </div>

        <div className="rounded-xl border border-brand/25 bg-brand-muted/30 p-4 dark:border-brand/35 dark:bg-brand/10">
          <h3 className="text-sm font-semibold text-foreground">
            ข้อมูลสัญญาเช่า
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-foreground/60">
            กำหนดวันเริ่มเข้าพักและระยะสัญญา — ข้อมูลนี้ใช้แสดงในห้องและรองรับการสร้างเอกสารสัญญา
            (PDF) ในอนาคต
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-foreground">
                วันที่เริ่มเข้าพัก (ค.ศ.)
              </label>
              <p className="mt-1 text-[11px] text-foreground/50">
                ไม่บังคับให้เป็นวันนี้ — บันทึกย้อนหลังหรือนัดล่วงหน้าได้
              </p>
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
            <div className="sm:col-span-2">
              <span className="block text-sm font-semibold text-foreground">
                ระยะสัญญาเช่า
              </span>
              <p className="mt-1 text-[11px] text-foreground/50">
                เลือก 6 / 12 / 24 เดือน (ระบบใช้คำนวณวันสิ้นสุดสัญญาโดยประมาณ)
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
        </div>

        <div
          className="rounded-lg border border-dashed border-neutral-300 p-3 dark:border-white/15"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            addFiles("idCard", Array.from(e.dataTransfer.files));
          }}
        >
          <label className="block text-sm font-semibold text-foreground">
            แนบรูปบัตรประชาชน/หลักฐาน (หลายรูป)
          </label>
          <p className="mt-1 text-xs text-foreground/60">
            ลากไฟล์มาวางหรือเลือกไฟล์ (สูงสุด {MAX_FILES} รูป, ไม่เกิน{" "}
            {MAX_FILE_SIZE_MB}MB/รูป)
          </p>
          <div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
            <input
              ref={idCardInputRef}
              className="hidden"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) =>
                addFiles("idCard", Array.from(e.currentTarget.files ?? []))
              }
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => idCardInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-md bg-brand px-3 py-2 text-xs font-semibold text-brand-foreground hover:bg-brand-hover"
              >
                <i className="fa-solid fa-image" aria-hidden="true" />
                เลือกรูปภาพ
              </button>
              <span className="text-xs text-foreground/60">
                หรือ Drag & Drop ลงในกรอบนี้
              </span>
            </div>
          </div>
          {idCardImages.length > 0 ? (
            <div className="mt-2 flex items-center justify-between">
              <p className="text-xs text-foreground/60">
                เลือกแล้ว {idCardImages.length} รูป
              </p>
              <button
                type="button"
                onClick={() => clearFiles("idCard")}
                className="text-xs font-medium text-red-600 hover:text-red-700"
              >
                ลบทั้งหมด
              </button>
            </div>
          ) : null}
          {idCardPreviewUrls.length > 0 ? (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {idCardPreviewUrls.map((url, idx) => (
                <div key={`${url}-${idx}`} className="relative">
                  <img
                    src={url}
                    alt={`ตัวอย่างเอกสาร ${idx + 1}`}
                    className="h-auto w-auto max-h-48 max-w-full rounded-md object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => removeFile("idCard", idx)}
                    className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-black"
                  >
                    ลบ
                  </button>
                </div>
              ))}
            </div>
          ) : null}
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
              ไม่บังคับ — ถ้าไม่มียานพาหนะ ให้เว้นทุกช่องได้ รูปยานพาหนะจะส่งเมื่อมีทะเบียนรถคันที่ 1 เท่านั้น
            </p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground">
              ยานพาหนะที่นำมาใช้ (คันที่ 1)
            </label>
            <select
              className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-foreground dark:border-white/10 dark:bg-neutral-900"
              value={vehicle1Type}
              onChange={(e) => setVehicle1Type(e.target.value as VehicleType)}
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
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles("vehicle", Array.from(e.dataTransfer.files));
            }}
          >
            <label className="block text-sm font-semibold text-foreground">
              แนบรูปยานพาหนะคันที่ 1 (หลายรูป)
            </label>
            <p className="mt-1 text-xs text-foreground/60">
              ลากไฟล์มาวางหรือเลือกไฟล์ (สูงสุด {MAX_FILES} รูป, ไม่เกิน{" "}
              {MAX_FILE_SIZE_MB}MB/รูป)
            </p>
            <input
              className="mt-2 block w-full text-sm text-foreground"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) =>
                addFiles("vehicle", Array.from(e.currentTarget.files ?? []))
              }
            />
            {vehicle1Images.length > 0 ? (
              <div className="mt-2 flex items-center justify-between">
                <p className="text-xs text-foreground/60">
                  เลือกแล้ว {vehicle1Images.length} รูป
                </p>
                <button
                  type="button"
                  onClick={() => clearFiles("vehicle")}
                  className="text-xs font-medium text-red-600 hover:text-red-700"
                >
                  ลบทั้งหมด
                </button>
              </div>
            ) : null}
            {vehiclePreviewUrls.length > 0 ? (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {vehiclePreviewUrls.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative">
                    <img
                      src={url}
                      alt={`ตัวอย่างรถ ${idx + 1}`}
                      className="h-20 w-full rounded-md object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeFile("vehicle", idx)}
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
              key={`vehicle-extra-${idx}`}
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
                      updateVehicleBlock(idx, "vehicleDetails", e.target.value)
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
          บันทึกผู้เช่าแล้ว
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

