"use client";
import { Check, Minus } from "lucide-react";
import { useSettings } from "@/lib/useSettings";
import { fmtVnd, monthsLabel } from "@/lib/plans";
import type { PlanConfig } from "@/lib/types";
import { SITE } from "@/lib/site";

type Row = [string, (p: PlanConfig) => string | boolean];
const ROWS: Row[] = [
  ["Giá", (p) => (p.price ? fmtVnd(p.price) : "Miễn phí")],
  ["Thời hạn", (p) => (p.id === "free" ? "Không giới hạn" : monthsLabel(p.months))],
  ["Áp dụng cho", (p) => (p.id === "free" ? "Mọi thiệp" : "Mọi thiệp của tài khoản")],
  ["Tất cả mẫu thiệp & kiểu trang", () => true],
  ["Link riêng cho từng khách", () => true],
  ["Xác nhận tham dự & sổ lưu bút", () => true],
  ["Mã VietQR mừng cưới", () => true],
  ["Trình chiếu ảnh & tải video", () => true],
  ["Số ảnh mỗi thiệp", (p) => `${p.limits.photos} ảnh`],
  ["Tải nhạc riêng", (p) => p.limits.uploadMusic],
  ["Xuất danh sách khách ra Excel", (p) => p.limits.exportCsv],
  [`Ẩn dòng “Tạo thiệp tại ${SITE.domain}” cuối thiệp`, (p) => p.limits.hideBrand],
  ["Làm thiệp hộ", (p) => p.id === "studio"],
];

/** Bảng so sánh các gói, đọc từ cấu hình gói (quản trị sửa trong /admin-ad/goi). */
export function PlanCompare() {
  const { plans } = useSettings();
  return (
    <div className="card overflow-x-auto">
      <table className="compare">
        <thead>
          <tr><th scope="col">Quyền lợi</th>{plans.map((p) => <th key={p.id} scope="col" className={p.highlight ? "hl" : ""}>{p.name}</th>)}</tr>
        </thead>
        <tbody>
          {ROWS.map(([label, f]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {plans.map((p) => {
                const v = f(p);
                return <td key={p.id} className={p.highlight ? "hl" : ""}>{v === true ? <Check size={18} aria-label="Có" style={{ color: "var(--accent)" }} /> : v === false ? <Minus size={16} aria-label="Không" className="muted" /> : v}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
