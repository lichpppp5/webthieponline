import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/RequireAuth";
import { Upgrade } from "@/components/billing/Upgrade";

export const metadata: Metadata = { title: "Nâng cấp tài khoản" };

// Đường dẫn cũ (nâng cấp theo từng thiệp): giờ gói áp dụng cho cả tài khoản, nút quay lại về trang quản lý thiệp.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <Upgrade back={{ href: `/thiep/${id}`, label: "Quản lý thiệp" }} />
    </RequireAuth>
  );
}
