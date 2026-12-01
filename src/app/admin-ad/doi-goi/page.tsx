"use client";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { getApi } from "@/lib/data";
import type { PlanId } from "@/lib/types";
import { PLAN_LABEL, monthsLabel } from "@/lib/plans";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useLoad } from "@/components/admin/useAdmin";
import { useToast } from "@/components/site/Toast";

const PLANS: PlanId[] = ["free", "premium", "studio"];
const MONTHS: [number, string][] = [[1, "1 tháng"], [3, "3 tháng"], [6, "6 tháng"], [12, "1 năm"], [24, "2 năm"], [36, "3 năm"], [0, "Vĩnh viễn"]];

export default function Page() {
  const api = getApi();
  const toast = useToast();
  const { data, reload } = useLoad(() => Promise.all([api.adminListUsers(), api.adminListOrders()]));
  const [q, setQ] = useState("");
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get("q") || ""); }, []);
  const [draft, setDraft] = useState<Record<string, { plan: PlanId; months: number; note: string }>>({});
  const [busy, setBusy] = useState("");

  const list = useMemo(() => {
    const nq = q.trim().toLowerCase();
    return (data?.[0] || []).filter((u) => !nq || u.email.toLowerCase().includes(nq)).slice(0, 100);
  }, [data, q]);
  const manual = (data?.[1] || []).filter((o) => o.method === "manual").slice(0, 10);

  const apply = async (id: string, email: string) => {
    const d = draft[id];
    if (!d) return;
    setBusy(id);
    try {
      await api.adminSetUserPlan(id, d.plan, d.plan === "free" ? 0 : d.months, d.note);
      toast(`Đã chuyển ${email} sang gói ${PLAN_LABEL[d.plan]}`);
      setDraft((x) => { const n = { ...x }; delete n[id]; return n; });
      await reload();
    } catch (e) { toast((e as Error).message); }
    setBusy("");
  };

  return (
    <>
      <AdminTitle group="Người dùng" title="Đổi gói thủ công" desc="Nâng, hạ hoặc gia hạn gói cho một tài khoản (áp dụng cho mọi thiệp của tài khoản), ví dụ khi khách chuyển khoản sai nội dung hoặc được tặng gói. Thay đổi được ghi lại và không tính vào doanh thu." />
      <label className="relative mb-4 block max-w-md">
        <Search size={15} className="muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo email" aria-label="Tìm tài khoản" />
      </label>
      {!data ? <p className="muted">Đang tải…</p> : (
        <div className="card overflow-x-auto">
          <table className="adm-table">
            <thead><tr><th>Tài khoản</th><th>Gói hiện tại</th><th>Đổi sang</th><th>Thời hạn</th><th>Ghi chú</th><th /></tr></thead>
            <tbody>
              {list.map((u) => {
                const d = draft[u.id] || { plan: u.plan, months: 24, note: "" };
                const changed = !!draft[u.id];
                return (
                  <tr key={u.id}>
                    <td><b>{u.email || "(không có email)"}</b><div className="muted text-xs">{u.invitations} thiệp{u.locked ? " · đang khoá" : ""}</div></td>
                    <td>
                      <span className={`pill ${u.plan === "free" ? "" : "pill-maybe"}`} style={u.plan === "free" ? { background: "var(--soft)", color: "var(--muted)" } : undefined}>{PLAN_LABEL[u.plan]}</span>
                      {u.plan !== "free" && <div className="muted mt-1 text-xs">{u.plan_expires_at ? `đến ${fmtDate(u.plan_expires_at)}` : "vĩnh viễn"}</div>}
                    </td>
                    <td>
                      <select className="input !w-auto !py-1.5 text-sm" value={d.plan} onChange={(e) => setDraft((x) => ({ ...x, [u.id]: { ...d, plan: e.target.value as PlanId } }))} aria-label="Gói mới">
                        {PLANS.map((p) => <option key={p} value={p}>{PLAN_LABEL[p]}</option>)}
                      </select>
                    </td>
                    <td>
                      <select className="input !w-auto !py-1.5 text-sm" value={d.months} disabled={d.plan === "free"} onChange={(e) => setDraft((x) => ({ ...x, [u.id]: { ...d, months: Number(e.target.value) } }))} aria-label="Thời hạn">
                        {MONTHS.map(([m, l]) => <option key={m} value={m}>{l}</option>)}
                      </select>
                    </td>
                    <td><input className="input !py-1.5 text-sm" value={d.note} onChange={(e) => setDraft((x) => ({ ...x, [u.id]: { ...d, note: e.target.value } }))} placeholder="Lý do" aria-label="Ghi chú" /></td>
                    <td><button className="btn btn-sm btn-primary" disabled={busy === u.id || !changed} onClick={() => apply(u.id, u.email)}>Áp dụng</button></td>
                  </tr>
                );
              })}
              {list.length === 0 && <tr><td colSpan={6} className="muted py-10 text-center">Không tìm thấy tài khoản.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted mt-3 text-xs">Thời hạn tính từ hôm nay. Chọn “Vĩnh viễn” để không bao giờ hết hạn.</p>
      {manual.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">Thay đổi gần đây</h2>
          <ul className="card mt-3 divide-y text-sm" style={{ borderColor: "var(--line)" }}>
            {manual.map((o) => (
              <li key={o.id} className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-2.5" style={{ borderColor: "var(--line)" }}>
                <span>{o.email || (o.invitation_slug ? `/t/${o.invitation_slug}` : "")}</span>
                <b>→ {PLAN_LABEL[o.plan]}{o.plan !== "free" ? ` · ${monthsLabel(o.months || 0)}` : ""}</b>
                <span className="muted">{o.note}</span><span className="muted ml-auto">{fmtDateTime(o.created_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
