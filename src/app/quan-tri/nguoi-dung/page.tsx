"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { getApi } from "@/lib/data";
import { fmtDateTime } from "@/lib/format";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useLoad } from "@/components/admin/useAdmin";

export default function Page() {
  const api = getApi();
  const { data } = useLoad(() => api.adminListUsers());
  const [q, setQ] = useState("");
  const list = useMemo(() => (data || []).filter((u) => !q || u.email.toLowerCase().includes(q.toLowerCase())), [data, q]);
  return (
    <>
      <AdminTitle group="Người dùng" title="Người dùng" desc="Tài khoản đã đăng ký, số thiệp đã tạo và số lần đã thanh toán.">
        <label className="relative w-full sm:w-72">
          <Search size={15} className="muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input className="input !py-2 pl-9 text-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo email" aria-label="Tìm người dùng" />
        </label>
      </AdminTitle>
      {!data ? <p className="muted">Đang tải…</p> : (
        <div className="card overflow-x-auto">
          <table className="adm-table">
            <thead><tr><th>Email</th><th>Ngày đăng ký</th><th className="text-right">Số thiệp</th><th className="text-right">Đã thanh toán</th><th /></tr></thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id}>
                  <td className="font-medium">{u.email || <span className="muted">(không có email)</span>}</td>
                  <td>{u.created_at ? fmtDateTime(u.created_at) : "—"}</td>
                  <td className="text-right tabular-nums">{u.invitations}</td>
                  <td className="text-right tabular-nums">{u.paid_orders}</td>
                  <td className="text-right"><Link href={`/quan-tri/doi-goi?q=${encodeURIComponent(u.email)}`} className="btn btn-sm">Xem thiệp & đổi gói</Link></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={5} className="muted py-10 text-center">Không có người dùng.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted mt-3 text-xs">{list.length} người dùng</p>
    </>
  );
}
