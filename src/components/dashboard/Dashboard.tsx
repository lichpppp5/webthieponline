"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Settings2, Trash2, Crown } from "lucide-react";
import { PLAN_LABEL, activePlan, planOf } from "@/lib/plans";
import { getApi } from "@/lib/data";
import type { Invitation, MyAccount } from "@/lib/types";
import { CATEGORIES, CATMAP, focusOf, getTemplate } from "@/lib/catalog";
import { photoImg, photoSrc } from "@/lib/photo";
import { CAT_SHOW } from "@/components/home/CategoryShowcase";
import { fmtDate, fmtLong, parseISODate } from "@/lib/format";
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
      {list && list.length > 0 && (
        <div className="dash-sum mt-6">
          <div><b>{list.length}</b><small>Thiệp</small></div>
          <div><b>{list.filter((i) => i.status === "published").length}</b><small>Đã phát hành</small></div>
          <div><b>{list.reduce((n, i) => n + (i.views || 0), 0).toLocaleString("vi-VN")}</b><small>Lượt xem</small></div>
        </div>
      )}
      {list && list.length === 0 && (
        <div className="card mt-8 flex flex-col items-center gap-3 p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold">Bạn chưa có thiệp nào</h2>
          <p className="muted max-w-sm">Chọn dịp để xem mẫu phù hợp. Bạn có thể lưu nháp và quay lại sửa bất cứ lúc nào.</p>
          <div className="mt-4 grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
            {CATEGORIES.map((ct) => (
              <Link key={ct.id} href={`/mau-thiep?loai=${ct.id}`} className="drawer-cat">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoSrc(CAT_SHOW[ct.id].photo)} alt="" style={photoImg(focusOf(CAT_SHOW[ct.id].photo))} />
                <span><b>{CAT_SHOW[ct.id].title}</b></span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {list && list.length > 0 && (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {list.map((inv) => {
            const t = getTemplate(inv.template), cat = CATMAP[t.cat], c = inv.content;
            const e0 = c.events.find((e) => e.date);
            const d = e0 ? parseISODate(e0.date) : null;
            const left = d ? Math.round((+d - +new Date(new Date().toDateString())) / 864e5) : null;
            return (
              <div key={inv.id} className="card dash-card">
                <Link href={`/thiep/${inv.id}`} className="dash-thumb" aria-label="Quản lý thiệp"><TemplateThumbFor inv={inv} /></Link>
                <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`pill ${inv.status === "published" ? "pill-yes" : "pill-maybe"}`}>{inv.status === "published" ? "Đã phát hành" : "Nháp"}</span>
                    {planOf(inv) !== "free" && <span className="pill pill-maybe">{PLAN_LABEL[planOf(inv)]}</span>}
                    {left !== null && left >= 0 && <span className="pill" style={{ background: "var(--soft)", color: "var(--accent)" }}>{left === 0 ? "Hôm nay" : `Còn ${left} ngày`}</span>}
                  </div>
                  <h2 className="font-display truncate text-xl font-bold leading-tight">{cat.two ? `${c.name1} & ${c.name2}` : c.name1}</h2>
                  <p className="muted text-sm">{cat.short} · {t.name}</p>
                  <p className="muted text-sm">{e0 ? fmtLong(e0.date) : "Chưa có ngày"} · {inv.views} lượt xem</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    <Link href={`/thiep/${inv.id}`} className="btn btn-sm btn-primary"><Settings2 size={14} /> Quản lý</Link>
                    <Link href={`/soan-thiep/${inv.id}`} className="btn btn-sm"><Pencil size={14} /> Sửa</Link>
                    <Link href={`/t/${inv.slug}`} className="btn btn-sm btn-ghost" target="_blank" aria-label="Xem như khách"><Eye size={14} /></Link>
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
          <Link href="/mau-thiep" className="card dash-new"><Plus size={22} /> Tạo thiệp mới</Link>
        </div>
      )}
    </div>
  );
}
