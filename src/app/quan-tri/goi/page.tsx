"use client";
import { Loader2, Save } from "lucide-react";
import type { PlanConfig, PlanLimits } from "@/lib/types";
import { fmtVnd } from "@/lib/plans";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useSettingsEditor } from "@/components/admin/useAdmin";

const FLAGS: [keyof PlanLimits, string][] = [["uploadMusic", "Tải nhạc riêng"], ["hideBrand", "Ẩn dòng chữ thương hiệu"], ["exportCsv", "Xuất Excel danh sách xác nhận"]];

export default function Page() {
  const { s, update, save, dirty, saving } = useSettingsEditor();
  const setPlan = (id: string, patch: Partial<PlanConfig>) => update((x) => ({ ...x, plans: x.plans.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const setLimit = (p: PlanConfig, patch: Partial<PlanLimits>) => setPlan(p.id, { limits: { ...p.limits, ...patch } });
  return (
    <>
      <AdminTitle group="Kinh doanh" title="Tính năng & gói" desc="Giá, thời hạn, mô tả trên trang Bảng giá và quyền lợi của từng gói. Gói mua cho cả tài khoản, áp dụng cho mọi thiệp. Thay đổi áp dụng ngay cho đơn mới; đơn đã tạo giữ nguyên giá và thời hạn.">
        <button className="btn btn-primary" onClick={save} disabled={!dirty || saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu thay đổi</button>
      </AdminTitle>
      {!s ? <p className="muted">Đang tải…</p> : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {s.plans.map((p) => (
            <div key={p.id} className="card flex flex-col gap-4 p-5">
              <div className="flex items-center justify-between"><code className="muted text-xs">{p.id}</code>{p.price > 0 && <span className="text-sm font-semibold">{fmtVnd(p.price)}</span>}</div>
              <label className="label">Tên gói<input className="input" value={p.name} onChange={(e) => setPlan(p.id, { name: e.target.value })} /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="label">Giá (đồng)<input className="input" type="number" min={0} step={1000} value={p.price} disabled={p.id === "free"} onChange={(e) => setPlan(p.id, { price: Math.max(0, Number(e.target.value) || 0) })} /></label>
                <label className="label">Đơn vị<input className="input" value={p.unit} onChange={(e) => setPlan(p.id, { unit: e.target.value })} /></label>
              </div>
              {p.id !== "free" && (
                <label className="label">Thời hạn cho tài khoản (tháng, 0 = vĩnh viễn)
                  <input className="input" type="number" min={0} max={120} value={p.months} onChange={(e) => setPlan(p.id, { months: Math.max(0, Math.min(120, Math.round(Number(e.target.value) || 0))) })} />
                </label>
              )}
              <label className="label">Mô tả ngắn<input className="input" value={p.desc} onChange={(e) => setPlan(p.id, { desc: e.target.value })} /></label>
              <label className="label">Quyền lợi hiển thị (mỗi dòng một ý)
                <textarea className="input min-h-[130px]" value={p.features.join("\n")} onChange={(e) => setPlan(p.id, { features: e.target.value.split("\n") })} onBlur={() => setPlan(p.id, { features: p.features.map((f) => f.trim()).filter(Boolean) })} />
              </label>
              <label className="label">Chữ trên nút<input className="input" value={p.cta} onChange={(e) => setPlan(p.id, { cta: e.target.value })} /></label>
              <fieldset className="flex flex-col gap-2 rounded-xl border p-3 text-sm" style={{ borderColor: "var(--line)" }}>
                <legend className="px-1 text-xs font-semibold muted">Quyền lợi thực tế</legend>
                <label className="flex items-center justify-between gap-3">Số ảnh tối đa<input className="input !w-24 !py-1.5" type="number" min={1} max={200} value={p.limits.photos} onChange={(e) => setLimit(p, { photos: Math.max(1, Number(e.target.value) || 1) })} /></label>
                {FLAGS.map(([k, l]) => (
                  <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={!!p.limits[k]} onChange={(e) => setLimit(p, { [k]: e.target.checked })} />{l}</label>
                ))}
              </fieldset>
              <div className="flex flex-col gap-2 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={p.purchasable} disabled={p.id === "free"} onChange={(e) => setPlan(p.id, { purchasable: e.target.checked })} />Cho khách tự mua bằng chuyển khoản</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={!!p.highlight} onChange={(e) => setPlan(p.id, { highlight: e.target.checked })} />Đánh dấu “Khuyên dùng”</label>
              </div>
            </div>
          ))}
        </div>
      )}
      {dirty && <p className="mt-4 text-sm" style={{ color: "#a86d00" }}>Có thay đổi chưa lưu.</p>}
    </>
  );
}
