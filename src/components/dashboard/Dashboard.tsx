"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Settings2, Trash2, Crown } from "lucide-react";
import { PLAN_LABEL, activePlan, planOf } from "@/lib/plans";
import { getApi } from "@/lib/data";
import type { Invitation, MyAccount } from "@/lib/types";
import { CATMAP, getTemplate } from "@/lib/catalog";
import { fmtDate, fmtLong } from "@/lib/format";
import { TemplateThumbFor } from "./TemplateThumbFor";
import { DemoBanner } from "@/components/site/DemoBanner";
import { useToast } from "@/components/site/Toast";

export function Dashboard() {
  const [list, setList] = useState<Invitation[] | null>(null);
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const [acc, setAcc] = useState<MyAccount | null>(null);
  const toast = useToast();
  // Lấy gói tài khoản trước (đồng thời đồng bộ gói cho mọi thiệp), rồi mới tải danh sách thiệp.
  const load = () => getApi().myAccount().catch(() => null).then((a) => { setAcc(a); return getApi().listMyInvitations(); }).then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const del = async (id: string) => {
    try { await getApi().deleteInvitation(id); toast("Đã xóa thiệp"); setConfirm(null); load(); }
    catch (e) { toast("Chưa xóa được: " + (e as Error).message); }
  };
  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Bảng điều khiển</p>
          <h1 className="font-display mt-1 text-4xl font-bold">Thiệp của tôi</h1>
        </div>
        <Link href="/mau-thiep" className="btn btn-primary"><Plus size={17} /> Tạo thiệp mới</Link>
      </div>
      <div className="mt-6"><DemoBanner /></div>
      {acc?.locked && (
        <div className="card mt-6 p-5" style={{ borderColor: "#c0392b" }}>
          <b>Tài khoản đang bị khoá.</b> <span className="muted">Thiệp tạm thời không hiện với khách và bạn chưa sửa được. Vui lòng <Link href="/lien-he" className="underline">liên hệ hỗ trợ</Link>.</span>
        </div>
      )}
      {acc && !acc.locked && (
        <div className="card mt-6 flex flex-wrap items-center gap-3 p-4 text-sm">
          <Crown size={18} style={{ color: "var(--gold)" }} />
          {activePlan(acc) === "free" ? (
            <span>Tài khoản đang dùng gói <b>Miễn phí</b>. Nâng cấp một lần, <b>mọi thiệp</b> của bạn được thêm ảnh, tải nhạc riêng và ẩn thương hiệu.</span>
          ) : (
            <span>Gói <b>{PLAN_LABEL[activePlan(acc)]}</b> · {acc.plan_expires_at ? `dùng đến ${fmtDate(acc.plan_expires_at)}` : "vĩnh viễn"} · áp dụng cho mọi thiệp.</span>
          )}
          <Link href="/nang-cap" className="btn btn-sm ml-auto">{activePlan(acc) === "free" ? "Nâng cấp" : "Gia hạn / đổi gói"}</Link>
        </div>
      )}
      {err && <p className="mt-6" style={{ color: "var(--accent)" }}>Không tải được danh sách: {err}</p>}
      {!list && !err && <p className="muted mt-10">Đang tải…</p>}
      {list && list.length === 0 && (
        <div className="card mt-8 flex flex-col items-center gap-3 p-12 text-center">
          <h2 className="font-display text-2xl font-bold">Bạn chưa có thiệp nào</h2>
          <p className="muted max-w-sm">Chọn một mẫu để bắt đầu. Bạn có thể lưu nháp và quay lại sửa bất cứ lúc nào.</p>
          <Link href="/mau-thiep" className="btn btn-primary mt-2">Chọn mẫu thiệp</Link>
        </div>
      )}
      {list && list.length > 0 && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((inv) => {
            const t = getTemplate(inv.template), cat = CATMAP[t.cat], c = inv.content;
            const e0 = c.events.find((e) => e.date);
            return (
              <div key={inv.id} className="card overflow-hidden">
                <div className="relative h-44 overflow-hidden"><TemplateThumbFor inv={inv} /></div>
                <div className="flex flex-col gap-3 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="muted text-xs">{cat.short} · {t.name}</span>
                    <span className="flex gap-1.5">{planOf(inv) !== "free" && <span className="pill pill-maybe">{PLAN_LABEL[planOf(inv)]}</span>}<span className={`pill ${inv.status === "published" ? "pill-yes" : "pill-maybe"}`}>{inv.status === "published" ? "Đã phát hành" : "Nháp"}</span></span>
                  </div>
                  <h2 className="font-display text-xl font-bold leading-tight">{cat.two ? `${c.name1} & ${c.name2}` : c.name1}</h2>
                  <p className="muted text-sm">{e0 ? fmtLong(e0.date) : "Chưa có ngày"} · {inv.views} lượt xem</p>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/thiep/${inv.id}`} className="btn btn-sm btn-primary"><Settings2 size={14} /> Quản lý</Link>
                    <Link href={`/soan-thiep/${inv.id}`} className="btn btn-sm"><Pencil size={14} /> Sửa</Link>
                    <Link href={`/t/${inv.slug}`} className="btn btn-sm" target="_blank"><Eye size={14} /> Xem</Link>
                    {planOf(inv) === "free" && <Link href="/nang-cap" className="btn btn-sm" title="Nâng cấp tài khoản"><Crown size={14} style={{ color: "var(--gold)" }} /> Nâng cấp</Link>}
                    {confirm === inv.id ? (
                      <span className="flex items-center gap-1">
                        <button className="btn btn-sm" style={{ color: "var(--accent)" }} onClick={() => del(inv.id)}>Xóa hẳn</button>
                        <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(null)}>Hủy</button>
                      </span>
                    ) : (
                      <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(inv.id)} aria-label="Xóa thiệp"><Trash2 size={14} /></button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
