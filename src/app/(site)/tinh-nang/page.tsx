import Link from "next/link";
import type { Metadata } from "next";
import { FeatureGrid } from "@/components/home/Features";

export const metadata: Metadata = { title: "Tính năng" };

export default function Page() {
  return (
    <div className="container-x py-12">
      <p className="eyebrow">Tính năng</p>
      <h1 className="font-display mt-2 text-4xl font-bold">Mọi thứ một tấm thiệp cần</h1>
      <p className="muted mt-2 max-w-2xl">Mỗi tính năng có thể bật hoặc tắt trong trình soạn thiệp, tùy dịp và tùy ý bạn.</p>
      <div className="mt-10"><FeatureGrid /></div>
      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/mau-thiep" className="btn btn-primary btn-lg">Chọn mẫu và thử ngay</Link>
        <Link href="/xem-mau/hong-diep" className="btn btn-lg">Xem một thiệp mẫu</Link>
      </div>
    </div>
  );
}
