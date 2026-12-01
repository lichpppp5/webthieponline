"use client";
import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { getApi } from "@/lib/data";
import type { PlanId, Promo } from "@/lib/types";
import { PLAN_LABEL, fmtVnd, normCode } from "@/lib/plans";
import { fmtDateTime } from "@/lib/format";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useLoad } from "@/components/admin/useAdmin";
import { useToast } from "@/components/site/Toast";

type Draft = Omit<Promo, "used" | "created_at">;
const blank = (): Draft => ({ code: "", kind: "percent", value: 10, plans: [], max_uses: null, expires_at: null, active: true, note: "" });
const PAID: PlanId[] = ["premium", "studio"];

export default function Page() {
  const api = getApi();
  const toast = useToast();
  const { data, reload } = useLoad(() => api.adminListPromos());
  const [d, setD] = useState<Draft>(blank());
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState("");

  const save = async (p: Draft) => {
    setBusy(true);
    try { await api.adminSavePromo(p); toast(`Đã lưu mã ${normCode(p.code)}`); await reload(); return true; }
    catch (e) { toast((e as Error).message); return false; }
    finally { setBusy(false); }
  };
  const create = async () => {
    if (!normCode(d.code)) return toast("Hãy nhập mã");
    if (data?.some((p) => p.code === normCode(d.code))) return toast("Mã này đã có");
    if (d.kind === "percent" && (d.value < 1 || d.value > 100)) return toast("Phần trăm giảm từ 1 đến 100");
    if (await save(d)) setD(blank());
  };
  const describe = (p: Promo | Draft) => (p.kind === "percent" ? (p.value >= 100 ? "Miễn phí 100%" : `Giảm ${p.value}%`) : `Giảm ${fmtVnd(p.value)}`);

  return (
    <>
      <AdminTitle group="Kinh doanh" title="Mã khuyến mãi" desc="Khách nhập mã ở trang nâng cấp. Mã giảm 100% sẽ nâng gói ngay mà không cần chuyển khoản (ghi là “Nhận gói bằng mã”, không tính doanh thu)." />
      <section className="card grid gap-4 p-5 md:grid-cols-[repeat(4,minmax(0,1fr))]">
        <label className="label">Mã<input className="input uppercase" value={d.code} onChange={(e) => setD({ ...d, code: normCode(e.target.value) })} placeholder="VD: CUOI2027" /></label>
        <label className="label">Loại giảm
          <select className="input" value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as Draft["kind"] })}><option value="percent">Theo phần trăm</option><option value="fixed">Số tiền cố định</option></select>
        </label>
        <label className="label">{d.kind === "percent" ? "Phần trăm (%)" : "Số tiền (đồng)"}<input className="input" type="number" min={0} step={d.kind === "percent" ? 1 : 1000} value={d.value} onChange={(e) => setD({ ...d, value: Math.max(0, Number(e.target.value) || 0) })} /></label>
        <label className="label">Số lượt tối đa<input className="input" type="number" min={1} value={d.max_uses ?? ""} onChange={(e) => setD({ ...d, max_uses: e.target.value ? Math.max(1, Number(e.target.value)) : null })} placeholder="Không giới hạn" /></label>
        <label className="label">Hết hạn<input className="input" type="date" value={d.expires_at ? d.expires_at.slice(0, 10) : ""} onChange={(e) => setD({ ...d, expires_at: e.target.value ? new Date(e.target.value + "T23:59:59").toISOString() : null })} /></label>
        <fieldset className="label">Áp dụng cho
          <div className="flex h-[46px] items-center gap-4 text-sm font-normal" style={{ color: "var(--fg)" }}>
            {PAID.map((p) => <label key={p} className="flex items-center gap-1.5"><input type="checkbox" checked={d.plans.includes(p)} onChange={(e) => setD({ ...d, plans: e.target.checked ? [...d.plans, p] : d.plans.filter((x) => x !== p) })} />{PLAN_LABEL[p]}</label>)}
          </div>
          <span className="hint">Không chọn = mọi gói</span>
        </fieldset>
        <label className="label md:col-span-2">Ghi chú nội bộ<input className="input" value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} placeholder="VD: tặng khách hội chợ cưới" /></label>
        <div className="flex items-end md:col-span-4"><button className="btn btn-primary" onClick={create} disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} Tạo mã · {describe(d)}</button></div>
      </section>

      {!data ? <p className="muted mt-6">Đang tải…</p> : (
        <div className="card mt-6 overflow-x-auto">
          <table className="adm-table">
            <thead><tr><th>Mã</th><th>Ưu đãi</th><th>Gói</th><th className="text-right">Đã dùng</th><th>Hết hạn</th><th>Bật</th><th /></tr></thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.code} style={!p.active ? { opacity: 0.55 } : undefined}>
                  <td><code className="font-semibold">{p.code}</code>{p.note && <div className="muted text-xs">{p.note}</div>}</td>
                  <td>{describe(p)}</td>
                  <td>{p.plans.length ? p.plans.map((x) => PLAN_LABEL[x]).join(", ") : "Mọi gói"}</td>
                  <td className="text-right tabular-nums">{p.used}{p.max_uses != null ? ` / ${p.max_uses}` : ""}</td>
                  <td>{p.expires_at ? fmtDateTime(p.expires_at) : "Không"}</td>
                  <td><input type="checkbox" checked={p.active} onChange={(e) => save({ ...p, active: e.target.checked })} aria-label={`Bật mã ${p.code}`} /></td>
                  <td className="text-right">
                    {confirm === p.code ? (
                      <span className="inline-flex gap-1"><button className="btn btn-sm" style={{ color: "var(--accent)" }} onClick={async () => { await api.adminDeletePromo(p.code).catch((e) => toast(e.message)); setConfirm(""); reload(); }}>Xóa hẳn</button><button className="btn btn-sm btn-ghost" onClick={() => setConfirm("")}>Hủy</button></span>
                    ) : <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(p.code)} aria-label={`Xóa mã ${p.code}`}><Trash2 size={14} /></button>}
                  </td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan={7} className="muted py-10 text-center">Chưa có mã khuyến mãi.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
