"use client";

import { useEffect, useMemo, type RefObject } from "react";

export type StoredImage = { id: string; src: string };

type Props = {
  title: string;
  hint: string;
  existing: StoredImage[];
  existingLabel?: string;
  newFiles: File[];
  maxFiles: number;
  maxMb: number;
  deletingId: string | null;
  onDeleteExisting: (id: string) => void;
  onAddFiles: (files: File[]) => void;
  onRemoveNewFile: (index: number) => void;
  onClearNewFiles: () => void;
  fileInputRef?: RefObject<HTMLInputElement | null>;
};

export function EditableImageSection({
  title,
  hint,
  existing,
  existingLabel = "รูปที่บันทึกแล้ว",
  newFiles,
  maxFiles,
  maxMb,
  deletingId,
  onDeleteExisting,
  onAddFiles,
  onRemoveNewFile,
  onClearNewFiles,
  fileInputRef,
}: Props) {
  const newPreviewUrls = useMemo(
    () => newFiles.map((f) => URL.createObjectURL(f)),
    [newFiles],
  );

  useEffect(() => {
    return () => {
      newPreviewUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [newPreviewUrls]);

  const totalCount = existing.length + newFiles.length;
  const atMax = totalCount >= maxFiles;

  return (
    <div
      className="rounded-lg border border-dashed border-neutral-300 p-3 dark:border-white/15"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!atMax) onAddFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <label className="block text-sm font-semibold text-foreground">{title}</label>
      <p className="mt-1 text-xs text-foreground/60">{hint}</p>

      {existing.length > 0 ? (
        <div className="mt-3">
          <p className="mb-2 text-xs font-medium text-foreground/55">
            {existingLabel} ({existing.length} รูป)
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {existing.map((img, idx) => (
              <div key={img.id} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={`${existingLabel} ${idx + 1}`}
                  className="h-auto w-full max-h-48 rounded-md object-contain bg-neutral-100 dark:bg-white/5"
                />
                <button
                  type="button"
                  disabled={deletingId === img.id}
                  onClick={() => onDeleteExisting(img.id)}
                  className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-black disabled:opacity-50"
                >
                  {deletingId === img.id ? "…" : "ลบ"}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
        <input
          ref={fileInputRef}
          className="hidden"
          type="file"
          accept="image/*"
          multiple
          disabled={atMax}
          onChange={(e) => {
            onAddFiles(Array.from(e.currentTarget.files ?? []));
            e.currentTarget.value = "";
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={atMax}
            onClick={() => fileInputRef?.current?.click()}
            className="inline-flex items-center gap-2 rounded-md bg-brand px-3 py-2 text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50"
          >
            <i className="fa-solid fa-image" aria-hidden="true" />
            เพิ่มรูปใหม่
          </button>
          <span className="text-xs text-foreground/60">
            {atMax
              ? `ครบ ${maxFiles} รูปแล้ว`
              : `รวมได้สูงสุด ${maxFiles} รูป · ไม่เกิน ${maxMb}MB/รูป`}
          </span>
        </div>
      </div>

      {newFiles.length > 0 ? (
        <div className="mt-2 flex items-center justify-between">
          <p className="text-xs text-foreground/60">
            รูปใหม่ {newFiles.length} รูป (จะอัปโหลดเมื่อกดบันทึก)
          </p>
          <button
            type="button"
            onClick={onClearNewFiles}
            className="text-xs font-medium text-red-600 hover:text-red-700"
          >
            ลบรูปใหม่ทั้งหมด
          </button>
        </div>
      ) : null}

      {newPreviewUrls.length > 0 ? (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {newPreviewUrls.map((url, idx) => (
            <div key={`${url}-${idx}`} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`รูปใหม่ ${idx + 1}`}
                className="h-20 w-full rounded-md object-cover"
              />
              <button
                type="button"
                onClick={() => onRemoveNewFile(idx)}
                className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-black"
              >
                ลบ
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
