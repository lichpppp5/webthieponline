"use client";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { getApi } from "@/lib/data";
import { getTemplate } from "@/lib/catalog";
import { PLAN_LABEL, fmtVnd } from "@/lib/plans";
import { fmtDateTime } from "@/lib/format";
import { AdminTitle, StatCard } from "@/components/admin/AdminShell";
import { DAY, useLoad } from "@/components/admin/useAdmin";
import { StatusPill } from "@/components/billing/Upgrade";
import { GoLive } from "@/components/admin/GoLive";

export default function Page() {
  const api = getApi();
  const { data } = useLoad(() => Promise.all([api.adminListUsers(), api.adminListInvitations(), api.adminListOrders()]));
  const s = useMemo(() => {
    if (!data) return null;
    const [users, invs, orders] = data;
    const from = Date.now() - 30 * DAY;
    const paid30 = orders.filter((o) => o.status === "paid" && o.method === "transfer" && +new Date(o.paid_at || o.created_at) >= from);
    const tplCount = new Map<string, number>();
    invs.forEach((i) => tplCount.set(i.template, (tplCount.get(i.template) || 0) + 1));
    return {
      users: users.length,
      newUsers: users.filter((u) => u.created_at && +new Date(u.created_at) >= from).length,
      invs: invs.length,
      published: invs.filter((i) => i.status === "published").length,
      paidInvs: invs.filter((i) => i.plan && i.plan !== "free").length,
      views: invs.reduce((n, i) => n + (i.views || 0), 0),
      revenue: paid30.reduce((n, o) => n + o.amount, 0),
      pending: orders.filter((o) => o.status === "pending"),
      topTpl: Array.from(tplCount).sort((a, b) => b[1] - a[1]).slice(0, 6),
      recentUsers: users.slice(0, 6),
    };
  }, [data]);

  return (
    <>
      <AdminTitle group="Tổng quan" title="Bảng điều khiển" desc="Số liệu chính của website. Doanh thu chỉ tính chuyển khoản đã xác nhận." />
      <GoLive />
      {!s ? <p className="muted">Đang tải…</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Người dùng" value={String(s.users)} sub={`${s.newUsers} mới trong 30 ngày`} dot="#6b8afd" />
            <StatCard label="Thiệp" value={String(s.invs)} sub={`${s.published} đã phát hành · ${s.paidInvs} trả phí`} dot="#d93d66" />
            <StatCard label="Lượt xem thiệp" value={s.views.toLocaleString("vi-VN")} sub="Tổng cộng" dot="#2ea37a" />
            <StatCard label="Doanh thu · 30 ngày" value={fmtVnd(s.revenue)} sub={`${s.pending.length} đơn đang chờ xác nhận`} dot="#c9962f" />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <section className="card p-5">
              <div className="flex items-center justify-between"><h2 className="font-semibold">Đơn chờ xác nhận</h2><Link href="/admin-ad/thanh-toan" className="btn btn-sm btn-ghost">Tất cả <ArrowRight size={14} /></Link></div>
              {s.pending.length === 0 ? <p className="muted mt-3 text-sm">Không có đơn nào đang chờ.</p> : (
                <ul className="mt-3 divide-y" style={{ borderColor: "var(--line)" }}>
                  {s.pending.slice(0, 6).map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm" style={{ borderColor: "var(--line)" }}>
                      <code className="font-semibold">{o.code}</code><span>{PLAN_LABEL[o.plan]}</span><b>{fmtVnd(o.amount)}</b>
                      <span className="muted truncate">{o.email}</span><span className="ml-auto"><StatusPill status={o.status} /></span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="card p-5">
              <h2 className="font-semibold">Mẫu được dùng nhiều</h2>
              {s.topTpl.length === 0 ? <p className="muted mt-3 text-sm">Chưa có thiệp nào.</p> : (
                <ul className="mt-3 flex flex-col gap-2 text-sm">
                  {s.topTpl.map(([id, n]) => {
                    const max = s.topTpl[0][1];
                    return (
                      <li key={id} className="grid grid-cols-[110px_1fr_28px] items-center gap-3">
                        <span className="truncate">{getTemplate(id).name}</span>
                        <span className="h-2 rounded-full" style={{ width: `${(n / max) * 100}%`, background: "var(--accent)", opacity: 0.8 }} />
                        <span className="text-right tabular-nums">{n}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <h2 className="mt-6 font-semibold">Người dùng mới</h2>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                {s.recentUsers.map((u) => <li key={u.id} className="flex justify-between gap-3"><span className="truncate">{u.email}</span><span className="muted shrink-0">{u.created_at ? fmtDateTime(u.created_at) : ""}</span></li>)}
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  );
}
