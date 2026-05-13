import Swal from "sweetalert2";

const confirmBtn = "#8ea06d";
const cancelBtn = "#6b7280";

/** แจ้งเตือนแบบโมดัล (SweetAlert2) — ไม่ใช่ alert() ของเบราว์เซอร์ */
export async function swalAlert(
  message: string,
  icon: "error" | "success" | "info" | "warning" = "info",
  title?: string,
): Promise<void> {
  await Swal.fire({
    icon,
    title:
      title ??
      (icon === "error"
        ? "เกิดข้อผิดพลาด"
        : icon === "success"
          ? "สำเร็จ"
          : icon === "warning"
            ? "คำเตือน"
            : "แจ้งให้ทราบ"),
    text: message,
    confirmButtonText: "ตกลง",
    confirmButtonColor: confirmBtn,
  });
}

/** แจ้งแบบ toast มุมจอ — ปิดเองหลัง `timer` ms */
export function swalToast(
  message: string,
  icon: "success" | "error" | "info" | "warning" = "success",
  timerMs = 3000,
): void {
  void Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title: message,
    showConfirmButton: false,
    timer: timerMs,
    timerProgressBar: true,
  });
}

export async function swalConfirm(
  text: string,
  title = "ยืนยันการทำรายการ",
): Promise<boolean> {
  const r = await Swal.fire({
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: "ตกลง",
    cancelButtonText: "ยกเลิก",
    confirmButtonColor: confirmBtn,
    cancelButtonColor: cancelBtn,
    reverseButtons: true,
  });
  return r.isConfirmed;
}
