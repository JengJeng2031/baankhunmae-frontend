import Link from "next/link";
import { RenterForm } from "./renter-form";

type Props = { params: Promise<{ id: string }> };

export default async function AddRenterPage({ params }: Props) {
  const { id } = await params;

  return (
    <div className="w-full">
      <div className="mb-2">
        <Link
          href={`/dashboard/rooms/${encodeURIComponent(id)}`}
          className="inline-flex items-center gap-2 rounded-md px-1 py-1 text-sm font-medium text-brand hover:text-brand-hover"
        >
          <i className="fa-solid fa-angle-left" aria-hidden="true" />
          <span>กลับ</span>
        </Link>
      </div>
      <h1 className="text-2xl font-semibold text-foreground">เพิ่มข้อมูลผู้เช่า</h1>
      <RenterForm roomId={id} />
    </div>
  );
}

