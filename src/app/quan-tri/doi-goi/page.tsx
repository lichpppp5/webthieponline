"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { getApi } from "@/lib/data";
import type { PlanId } from "@/lib/types";
import { CATMAP, getTemplate } from "@/lib/catalog";
import { PLAN_LABEL, planOf } from "@/lib/plans";
import { fmtDateTime, stripVN } from "@/lib/format";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useLoad } from "@/components/admin/useAdmin";
import { useToast } from "@/components/site/Toast";

const PLANS: PlanId[] = ["free", "premium", "studio"];

export default function Page() {
  const api = getApi();
  const toast = useToast();
  const { data, reload } = useLoad(() => Promise.all([api.adminListInvitations(), api.adminListOrders()]));
  const [q, setQ] = useState("");
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get("q") || ""); }, []);
  const [draft, setDraft] = useState<Record<string, { plan: PlanId; note: string }>>({});
  const [busy, setBusy] = useState("");

  const list = useMemo(() => {
    const nq = stripVN(q).toLowerCase();
    return (data?.[0] || []).filter((i) => !nq || stripVN(`${i.slug} ${i.owner_email} ${i.content.name1} ${i.content.name2}`).toLowerCase().includes(nq)).slice(0, 100);
  }, [data, q]);
  const manual = (data?.[1] || []).filter((o) => o.method === "manual").slice(0, 10);

  const apply = async (id: string) => {
    const d = draft[id];
    if (!d) return;
    setBusy(id);
    try {
      await api.adminSetPlan(id, d.plan, d.note);
      toast(`Đã chuyển thiệp sang gói ${PLAN_LABEL[d.plan]}`);
      setDraft((x) => { const n = { ...x }; delete n[id]; return n; });
      await reload();
    } catch (e) { toast((e as Error).message); }
    setBusy("");
  };

  return (
    <>
      <AdminTitle group="Người dùng" title="Đổi gói thủ công" desc="Nâng hoặc hạ gói cho một thiệp, ví dụ khi khách chuyển khoản sai nội dung hoặc được tặng gói. Thay đổi được ghi lại và không tính vào doanh thu." />
      <label className="relative mb-4 block max-w-md">
        <Search size={15} className="muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo đường link, email chủ thiệp, tên" aria-label="Tìm thiệp" />
      </label>
      {!data ? <p className="muted">Đang tải…</p> : (
        <div className="card overflow-x-auto">
          <table className="adm-table">
            <thead><tr><th>Thiệp</th><th>Chủ thiệp</th><th>Gói hiện tại</th><th>Đổi sang</th><th>Ghi chú</th><th /></tr></thead>
            <tbody>
              {list.map((i) => {
                const cat = CATMAP[getTemplate(i.template).cat];
                const d = draft[i.id] || { plan: planOf(i), note: "" };
                return (
                  <tr key={i.id}>
                    <td><b>{cat.two ? `${i.content.name1} & ${i.content.name2}` : i.content.name1}</b><div className="muted text-xs"><Link href={`/t/${i.slug}`} target="_blank" className="hover:underline">/t/{i.slug}</Link></div></td>
                    <td className="max-w-[200px] truncate">{i.owner_email}</td>
                    <td><span className={`pill ${planOf(i) === "free" ? "" : "pill-maybe"}`} style={planOf(i) === "free" ? { background: "var(--soft)", color: "var(--muted)" } : undefined}>{PLAN_LABEL[planOf(i)]}</span></td>
                    <td>
                      <select className="input !w-auto !py-1.5 text-sm" value={d.plan} onChange={(e) => setDraft((x) => ({ ...x, [i.id]: { ...d, plan: e.target.value as PlanId } }))} aria-label="Gói mới">
                        {PLANS.map((p) => <option key={p} value={p}>{PLAN_LABEL[p]}</option>)}
                      </select>
                    </td>
                    <td><input className="input !py-1.5 text-sm" value={d.note} onChange={(e) => setDraft((x) => ({ ...x, [i.id]: { ...d, note: e.target.value } }))} placeholder="Lý do" aria-label="Ghi chú" /></td>
                    <td><button className="btn btn-sm btn-primary" disabled={busy === i.id || d.plan === planOf(i)} onClick={() => apply(i.id)}>Áp dụng</button></td>
                  </tr>
                );
              })}
              {list.length === 0 && <tr><td colSpan={6} className="muted py-10 text-center">Không tìm thấy thiệp.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {manual.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">Thay đổi gần đây</h2>
          <ul className="card mt-3 divide-y text-sm" style={{ borderColor: "var(--line)" }}>
            {manual.map((o) => (
              <li key={o.id} className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-2.5" style={{ borderColor: "var(--line)" }}>
                <span>/t/{o.invitation_slug}</span><b>→ {PLAN_LABEL[o.plan]}</b><span className="muted">{o.note}</span><span className="muted ml-auto">{fmtDateTime(o.created_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
