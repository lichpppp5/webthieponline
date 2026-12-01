"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Lock, Search, Unlock } from "lucide-react";
import { getApi } from "@/lib/data";
import type { UserRow } from "@/lib/types";
import { PLAN_LABEL } from "@/lib/plans";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useLoad } from "@/components/admin/useAdmin";
import { useToast } from "@/components/site/Toast";

export default function Page() {
  const api = getApi();
  const toast = useToast();
  const { data, reload } = useLoad(() => api.adminListUsers());
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState("");
  const list = useMemo(() => (data || []).filter((u) => !q || u.email.toLowerCase().includes(q.toLowerCase())), [data, q]);
  const paying = (data || []).filter((u) => u.plan !== "free").length;

  const toggleLock = async (u: UserRow) => {
    setBusy(u.id);
    try {
      await api.adminSetUserLocked(u.id, !u.locked);
      toast(u.locked ? `Đã mở khoá ${u.email}` : `Đã khoá ${u.email}`);
      setConfirm("");
      await reload();
    } catch (e) { toast((e as Error).message); }
    setBusy("");
  };

  return (
    <>
      <AdminTitle group="Người dùng" title="Người dùng" desc="Tài khoản đã đăng ký, gói đang dùng, số thiệp và số lần thanh toán. Khoá tài khoản rác: thiệp của tài khoản bị khoá không hiện với khách và chủ tài khoản không sửa hay mua gói được.">
        <label className="relative w-full sm:w-72">
          <Search size={15} className="muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input className="input !py-2 pl-9 text-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo email" aria-label="Tìm người dùng" />
        </label>
      </AdminTitle>
      {!data ? <p className="muted">Đang tải…</p> : (
        <div className="card overflow-x-auto">
          <table className="adm-table">
            <thead><tr><th>Email</th><th>Ngày đăng ký</th><th>Gói</th><th className="text-right">Số thiệp</th><th className="text-right">Đã thanh toán</th><th /></tr></thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id} style={u.locked ? { opacity: 0.6 } : undefined}>
                  <td className="font-medium">{u.email || <span className="muted">(không có email)</span>}{u.locked && <span className="pill pill-no ml-2">Đã khoá</span>}</td>
                  <td>{u.created_at ? fmtDateTime(u.created_at) : "—"}</td>
                  <td>
                    <span className={`pill ${u.plan === "free" ? "" : "pill-maybe"}`} style={u.plan === "free" ? { background: "var(--soft)", color: "var(--muted)" } : undefined}>{PLAN_LABEL[u.plan]}</span>
                    {u.plan !== "free" && <span className="muted ml-1.5 text-xs">{u.plan_expires_at ? `đến ${fmtDate(u.plan_expires_at)}` : "vĩnh viễn"}</span>}
                  </td>
                  <td className="text-right tabular-nums">{u.invitations}</td>
                  <td className="text-right tabular-nums">{u.paid_orders}</td>
                  <td className="whitespace-nowrap text-right">
                    <Link href={`/quan-tri/doi-goi?q=${encodeURIComponent(u.email)}`} className="btn btn-sm">Đổi gói</Link>{" "}
                    {confirm === u.id ? (
                      <>
                        <button className="btn btn-sm" style={{ color: u.locked ? undefined : "#c0392b" }} disabled={busy === u.id} onClick={() => toggleLock(u)}>{u.locked ? "Mở khoá" : "Khoá hẳn"}</button>{" "}
                        <button className="btn btn-sm btn-ghost" onClick={() => setConfirm("")}>Huỷ</button>
                      </>
                    ) : (
                      <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(u.id)} aria-label={u.locked ? "Mở khoá tài khoản" : "Khoá tài khoản"} title={u.locked ? "Mở khoá" : "Khoá"}>{u.locked ? <Unlock size={14} /> : <Lock size={14} />}</button>
                    )}
                  </td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={6} className="muted py-10 text-center">Không có người dùng.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted mt-3 text-xs">{list.length} người dùng · {paying} tài khoản đang dùng gói trả phí</p>
    </>
  );
}
