"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Circle, Copy, Crown, Download, ExternalLink, Eye, EyeOff, Heart, Link2, MessageSquareText, Pencil, Plus, Search, Share2, Trash2, Users } from "lucide-react";
import { PLAN_LABEL, limitsOf, planOf } from "@/lib/plans";
import { useSettings } from "@/lib/useSettings";
import { getApi } from "@/lib/data";
import type { Attending, Guest, Invitation, Rsvp, Wish } from "@/lib/types";
import { CATMAP, getTemplate } from "@/lib/catalog";
import { fmtDateTime, fmtLong, parseISODate, toCsv } from "@/lib/format";
import { qrSvg } from "@/lib/vietqr";
import { SITE } from "@/lib/site";
import { useAuth } from "@/components/site/AuthProvider";
import { copyText, useToast } from "@/components/site/Toast";
import { DemoBanner } from "@/components/site/DemoBanner";
import { TemplateThumbFor } from "./TemplateThumbFor";

type Tab = "tong-quan" | "khach" | "xac-nhan" | "loi-chuc";
const ATT: Record<Attending, string> = { yes: "Sẽ đến", maybe: "Chưa chắc", no: "Không đến" };

function siteBase() {
  if (typeof window === "undefined") return SITE.url;
  return process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
}
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
/** Tải mã QR dạng ảnh PNG (để in lên thiệp giấy, bảng chào). */
async function downloadQrPng(svg: string, name: string) {
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  await img.decode();
  const c = document.createElement("canvas");
  c.width = c.height = 1000;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 1000, 1000);
  ctx.drawImage(img, 60, 60, 880, 880);
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png"); a.download = name; a.click();
}
const daysTo = (iso?: string) => {
  const d = iso ? parseISODate(iso) : null;
  if (!d) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((+d - +today) / 864e5);
};

export function Manage({ id }: { id: string }) {
  const { user } = useAuth();
  const toast = useToast();
  const [inv, setInv] = useState<Invitation | null | undefined>(undefined);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [tab, setTab] = useState<Tab>("tong-quan");
  const api = getApi();
  const settings = useSettings();

  const load = useCallback(async () => {
    try {
      const i = await api.getInvitation(id);
      setInv(i);
      if (!i) return;
      const [g, r, w] = await Promise.all([api.listGuests(id), api.listRsvps(id), api.listAllWishes(id)]);
      setGuests(g); setRsvps(r); setWishes(w);
    } catch { setInv(null); }
  }, [api, id]);
  useEffect(() => { load(); const iv = setInterval(load, 30000); return () => clearInterval(iv); }, [load]);

  const stats = useMemo(() => {
    const yes = rsvps.filter((r) => r.attending === "yes");
    const bySide = (s: string) => yes.filter((r) => r.side === s).reduce((n, r) => n + (r.party_size || 1), 0);
    return {
      yes: yes.length, people: yes.reduce((s, r) => s + (r.party_size || 1), 0),
      maybe: rsvps.filter((r) => r.attending === "maybe").length, no: rsvps.filter((r) => r.attending === "no").length,
      a: bySide("a"), b: bySide("b"),
    };
  }, [rsvps]);

  if (inv === undefined) return <div className="container-x py-24 text-center muted">Đang tải…</div>;
  if (!inv || inv.owner !== user?.id)
    return (
      <div className="container-x flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Không mở được thiệp</h1>
        <Link href="/bang-dieu-khien" className="btn btn-primary">Về Thiệp của tôi</Link>
      </div>
    );

  const t = getTemplate(inv.template), cat = CATMAP[t.cat], c = inv.content;
  const title = cat.two ? `${c.name1} & ${c.name2}` : c.name1;
  const link = `${siteBase()}/t/${inv.slug}`;
  const guestLink = (g: Guest) => `${link}?k=${g.code}`;
  const e0 = c.events.find((e) => e.date);
  const left = daysTo(e0?.date);
  const sideLabel = (s: string) => (s === "a" ? c.families.a.label : s === "b" ? c.families.b.label : "");
  const published = inv.status === "published";
  const qr = qrSvg(link);

  const togglePublish = async () => {
    const next = published ? "draft" : "published";
    try { setInv(await api.updateInvitation(inv.id, { status: next })); toast(next === "published" ? "Đã phát hành thiệp" : "Đã chuyển về nháp"); }
    catch (e) { toast((e as Error).message); }
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title, text: `Thiệp mời: ${title}`, url: link }); } catch {} }
    else copyText(link, toast, "Đã sao chép link");
  };

  const todo: [boolean, string, React.ReactNode][] = [
    [published, "Phát hành thiệp", <button key="p" className="btn btn-sm btn-primary" onClick={togglePublish}>Phát hành</button>],
    [c.photos.length > 0, "Thêm ảnh bìa và album", <Link key="a" href={`/soan-thiep/${inv.id}`} className="btn btn-sm">Thêm ảnh</Link>],
    [guests.length > 0, "Tạo link riêng cho từng khách", <button key="g" className="btn btn-sm" onClick={() => setTab("khach")}>Tạo link</button>],
    [inv.views > 0, "Gửi thiệp cho khách (có người mở)", <button key="s" className="btn btn-sm" onClick={share}>Chia sẻ</button>],
    [rsvps.length > 0, "Nhận xác nhận đầu tiên", null],
  ];
  const doneCount = todo.filter((x) => x[0]).length;
  const activity = [
    ...rsvps.map((r) => ({ at: r.created_at, icon: <Users size={15} />, text: <><b>{r.name}</b> {ATT[r.attending].toLowerCase()}{r.attending === "yes" ? ` · ${r.party_size} người` : ""}</> })),
    ...wishes.map((w) => ({ at: w.created_at, icon: <Heart size={15} />, text: <><b>{w.name}</b> gửi lời chúc: <span className="muted">“{w.message.slice(0, 60)}{w.message.length > 60 ? "…" : ""}”</span></> })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  const total = rsvps.length || 1;

  const TABS: [Tab, string, number?][] = [["tong-quan", "Tổng quan"], ["khach", "Khách mời", guests.length], ["xac-nhan", "Xác nhận", rsvps.length], ["loi-chuc", "Lời chúc", wishes.length]];

  return (
    <div className="container-x py-8">
      <Link href="/bang-dieu-khien" className="muted inline-flex items-center gap-1 text-sm hover:underline"><ArrowLeft size={14} /> Thiệp của tôi</Link>

      <div className="card mg-head mt-3">
        <div className="mg-thumb"><TemplateThumbFor inv={inv} /></div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`pill ${published ? "pill-yes" : "pill-maybe"}`}>{published ? "Đã phát hành" : "Nháp"}</span>
            <span className={`pill ${planOf(inv) === "free" ? "" : "pill-maybe"}`} style={planOf(inv) === "free" ? { background: "var(--soft)", color: "var(--muted)" } : undefined}>{planOf(inv) !== "free" && <Crown size={12} className="mr-1" />}Gói {PLAN_LABEL[planOf(inv)]}</span>
            {left !== null && <span className="pill" style={{ background: "var(--soft)", color: "var(--accent)" }}>{left > 0 ? `Còn ${left} ngày` : left === 0 ? "Hôm nay" : "Đã diễn ra"}</span>}
          </div>
          <h1 className="font-display truncate text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="muted text-sm">{cat.label} · mẫu {t.name}{e0 ? ` · ${fmtLong(e0.date)}` : ""}</p>
          <div className="mt-1 flex flex-wrap gap-2">
            <Link href={`/soan-thiep/${inv.id}`} className="btn btn-sm btn-primary"><Pencil size={15} /> Sửa thiệp</Link>
            <Link href={`/t/${inv.slug}`} target="_blank" className="btn btn-sm"><Eye size={15} /> Xem như khách</Link>
            <button className="btn btn-sm" onClick={share}><Share2 size={15} /> Chia sẻ</button>
            {planOf(inv) === "free" && <Link href="/nang-cap" className="btn btn-sm"><Crown size={15} style={{ color: "var(--gold)" }} /> Nâng cấp</Link>}
            <button className="btn btn-sm btn-ghost" onClick={togglePublish}>{published ? "Chuyển về nháp" : "Phát hành"}</button>
          </div>
        </div>
      </div>
      <div className="mt-5"><DemoBanner /></div>

      <div className="mg-tabs mt-6" role="tablist">
        {TABS.map(([k, l, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={tab === k ? "on" : ""}>
            {l}{n !== undefined && <span className="cnt">{n}</span>}
          </button>
        ))}
      </div>

      {tab === "tong-quan" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {([["Sẽ đến", stats.yes, "nhóm"], ["Tổng số khách", stats.people, "người"], ["Lượt xem", inv.views, "lượt"], ["Lời chúc", wishes.length, ""]] as [string, number, string][]).map(([l, n, u]) => (
                <div key={l} className="card p-4"><div className="font-display text-3xl font-bold tabular-nums">{n}</div><div className="muted text-xs">{l}{u && ` · ${u}`}</div></div>
              ))}
            </div>

            <div className="card flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between"><h2 className="font-semibold">Phản hồi của khách</h2><span className="muted text-sm">{rsvps.length} trả lời</span></div>
              <div className="mg-bar" aria-label={`Sẽ đến ${stats.yes}, chưa chắc ${stats.maybe}, không đến ${stats.no}`}>
                <i className="yes" style={{ width: `${(stats.yes / total) * 100}%` }} /><i className="maybe" style={{ width: `${(stats.maybe / total) * 100}%` }} /><i className="no" style={{ width: `${(stats.no / total) * 100}%` }} />
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                <span><b className="dot yes" /> Sẽ đến {stats.yes}</span><span><b className="dot maybe" /> Chưa chắc {stats.maybe}</span><span><b className="dot no" /> Không đến {stats.no}</span>
              </div>
              {cat.two && stats.people > 0 && (
                <div className="mt-1 grid grid-cols-2 gap-3 border-t pt-3 text-sm" style={{ borderColor: "var(--line)" }}>
                  <div><span className="muted">{c.families.a.label}</span><div className="text-lg font-semibold tabular-nums">{stats.a} người</div></div>
                  <div><span className="muted">{c.families.b.label}</span><div className="text-lg font-semibold tabular-nums">{stats.b} người</div></div>
                </div>
              )}
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between"><h2 className="font-semibold">Việc cần làm</h2><span className="muted text-sm">{doneCount}/{todo.length}</span></div>
              <ul className="mt-3 flex flex-col">
                {todo.map(([ok, label, action]) => (
                  <li key={label} className="mg-todo">
                    {ok ? <CheckCircle2 size={19} style={{ color: "#1f9d5a" }} /> : <Circle size={19} className="muted" />}
                    <span className={`flex-1 ${ok ? "muted line-through" : ""}`}>{label}</span>
                    {!ok && action}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-5">
              <h2 className="font-semibold">Hoạt động gần đây</h2>
              {activity.length === 0 ? <p className="muted mt-2 text-sm">Chưa có hoạt động. Khi khách xác nhận hoặc gửi lời chúc, bạn sẽ thấy ở đây.</p> : (
                <ul className="mt-3 flex flex-col gap-3">
                  {activity.map((a, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full" style={{ background: "var(--soft)", color: "var(--accent)" }}>{a.icon}</span>
                      <span className="min-w-0 flex-1">{a.text}<small className="muted block">{fmtDateTime(a.at)}</small></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="card flex flex-col gap-4 p-5">
              <h2 className="font-semibold">Chia sẻ thiệp</h2>
              {!published && <p className="rounded-lg px-3 py-2 text-sm" style={{ background: "color-mix(in srgb, #f2b84b 18%, transparent)", color: "#8a5a00" }}>Thiệp đang là nháp. Bấm Phát hành để khách mở được link.</p>}
              <div className="flex min-w-0 items-center gap-2 rounded-xl px-3 py-2" style={{ background: "var(--bg)" }}>
                <Link2 size={16} className="muted shrink-0" />
                <code className="min-w-0 flex-1 truncate text-sm">{link}</code>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button className="btn btn-sm btn-primary" onClick={() => copyText(link, toast, "Đã sao chép link")}><Copy size={14} /> Sao chép</button>
                <button className="btn btn-sm" onClick={share}><Share2 size={14} /> Chia sẻ</button>
                <a className="btn btn-sm" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`} target="_blank" rel="noopener noreferrer">Facebook</a>
                <button className="btn btn-sm" onClick={() => copyText(`Trân trọng kính mời bạn đến dự ${cat.two ? "lễ cưới" : "buổi tiệc"} của ${title}. Thiệp mời: ${link}`, toast, "Đã sao chép lời mời kèm link")}><MessageSquareText size={14} /> Lời mời</button>
              </div>
              <p className="hint">Muốn thiệp ghi tên từng người, tạo link riêng ở tab Khách mời.</p>
            </div>
            <div className="card flex flex-col items-center gap-3 p-5 text-center">
              <h2 className="font-semibold">Mã QR của thiệp</h2>
              <div className="w-44 rounded-xl bg-white p-3" dangerouslySetInnerHTML={{ __html: qr }} />
              <button className="btn btn-sm" onClick={() => downloadQrPng(qr, `ma-qr-${inv.slug}.png`)}><Download size={14} /> Tải ảnh PNG</button>
              <p className="hint max-w-xs">In lên thiệp giấy hoặc bảng chào ở tiệc để khách quét xem thiệp và gửi lời chúc.</p>
            </div>
          </div>
        </div>
      )}

      {tab === "khach" && <GuestsTab inv={inv} guests={guests} rsvps={rsvps} reload={load} guestLink={guestLink} title={title} />}

      {tab === "xac-nhan" && <RsvpTab inv={inv} rsvps={rsvps} reload={load} sideLabel={sideLabel} csvOk={limitsOf(settings, planOf(inv)).exportCsv} people={stats.people} yes={stats.yes} />}

      {tab === "loi-chuc" && (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {wishes.length === 0 && <div className="card muted p-8 text-center md:col-span-2">Chưa có lời chúc nào.</div>}
          {wishes.map((w) => (
            <div key={w.id} className={`card flex flex-col gap-2 p-4 ${w.hidden ? "opacity-60" : ""}`}>
              <div className="flex items-center justify-between gap-2"><b>{w.name}</b><span className="muted text-xs">{fmtDateTime(w.created_at)}</span></div>
              <p className="whitespace-pre-wrap text-sm">{w.message}</p>
              <div className="flex gap-2">
                <button className="btn btn-sm" onClick={async () => { await api.setWishHidden(w.id, !w.hidden); load(); }}>{w.hidden ? <><Eye size={14} /> Hiện lại</> : <><EyeOff size={14} /> Ẩn khỏi thiệp</>}</button>
                <button className="btn btn-sm btn-ghost" onClick={async () => { await api.deleteWish(w.id); load(); }}><Trash2 size={14} /> Xóa</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GuestsTab({ inv, guests, rsvps, reload, guestLink, title }: { inv: Invitation; guests: Guest[]; rsvps: Rsvp[]; reload: () => void; guestLink: (g: Guest) => string; title: string }) {
  const toast = useToast();
  const api = getApi();
  const cat = CATMAP[getTemplate(inv.template).cat];
  const groups = cat.two ? [inv.content.families.a.label || "Nhà trai", inv.content.families.b.label || "Nhà gái", "Bạn bè", "Đồng nghiệp"] : ["Gia đình", "Bạn bè", "Đồng nghiệp", "Khách hàng"];
  const [names, setNames] = useState("");
  const [group, setGroup] = useState(groups[0]);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [q, setQ] = useState("");
  const answered = useMemo(() => new Map(rsvps.filter((r) => r.guest_id).map((r) => [r.guest_id!, r])), [rsvps]);
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = names.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 200);
    if (!list.length) return;
    setBusy(true);
    try { for (const n of list) await api.addGuest(inv.id, n, group); setNames(""); toast(`Đã tạo ${list.length} link riêng`); reload(); }
    catch (x) { toast("Chưa tạo được: " + (x as Error).message); }
    setBusy(false);
  };
  const shown = guests.filter((g) => (!filter || g.group_name === filter) && (!q || g.name.toLowerCase().includes(q.toLowerCase())));
  const message = (g: Guest) => `Trân trọng kính mời ${g.name} đến dự ${cat.two ? "lễ cưới" : "buổi tiệc"} của ${title}. Thiệp mời dành riêng cho bạn: ${guestLink(g)}`;
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
      <form onSubmit={add} className="card flex h-fit flex-col gap-4 p-5">
        <h2 className="flex items-center gap-2 font-semibold"><Users size={18} /> Thêm khách mời</h2>
        <label className="label" htmlFor="g-names">Tên hiển thị trên thiệp, mỗi dòng một khách
          <textarea id="g-names" className="input min-h-[140px]" value={names} onChange={(e) => setNames(e.target.value)} placeholder={"Anh Tuấn và gia đình\nChị Mai và người thương\nBác Hùng"} />
        </label>
        <label className="label" htmlFor="g-group">Nhóm
          <select id="g-group" className="input" value={group} onChange={(e) => setGroup(e.target.value)}>{groups.map((g) => <option key={g}>{g}</option>)}</select>
        </label>
        <button className="btn btn-primary" disabled={busy || !names.trim()}><Plus size={16} /> Tạo {names.split("\n").filter((s) => s.trim()).length || ""} link riêng</button>
        <p className="hint">Mỗi khách có một link riêng; thiệp ghi “Trân trọng kính mời” kèm tên của họ.</p>
      </form>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[180px] flex-1"><Search size={15} className="muted absolute left-3 top-1/2 -translate-y-1/2" /><input className="input !py-2 pl-9 text-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm khách" aria-label="Tìm khách" /></label>
          <select className="input !w-auto !py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Lọc nhóm">
            <option value="">Tất cả nhóm ({guests.length})</option>
            {Array.from(new Set(guests.map((g) => g.group_name))).map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <button className="btn btn-sm" disabled={!shown.length} onClick={() => download(`link-khach-${inv.slug}.csv`, toCsv([["Tên", "Nhóm", "Link", "Đã trả lời"], ...shown.map((g) => [g.name, g.group_name, guestLink(g), answered.get(g.id) ? ATT[answered.get(g.id)!.attending] : ""])]))}><Download size={14} /> Tải danh sách</button>
        </div>
        {guests.length > 0 && <p className="muted text-sm">{answered.size}/{guests.length} khách đã trả lời qua link riêng.</p>}
        {shown.length === 0 && <div className="card muted p-8 text-center">{guests.length ? "Không có khách khớp tìm kiếm." : "Chưa có khách nào. Thêm tên bên trái để tạo link riêng."}</div>}
        {shown.map((g) => {
          const r = answered.get(g.id);
          return (
            <div key={g.id} className="card flex min-w-0 flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><span className="truncate font-medium">{g.name}</span>{r ? <span className={`pill pill-${r.attending}`}>{ATT[r.attending]}{r.attending === "yes" ? ` · ${r.party_size}` : ""}</span> : <span className="pill" style={{ background: "var(--soft)", color: "var(--muted)" }}>Chưa trả lời</span>}</div>
                <div className="muted truncate text-xs">{g.group_name} · {guestLink(g)}</div>
              </div>
              <div className="flex gap-1">
                <button className="btn btn-sm" onClick={() => copyText(message(g), toast, `Đã sao chép lời mời cho ${g.name}`)} title="Sao chép lời mời kèm link"><MessageSquareText size={14} /> <span className="hidden sm:inline">Lời mời</span></button>
                <button className="btn btn-sm" onClick={() => copyText(guestLink(g), toast, `Đã sao chép link của ${g.name}`)} aria-label="Sao chép link"><Copy size={14} /></button>
                <a className="btn btn-sm btn-ghost" href={guestLink(g)} target="_blank" rel="noreferrer" aria-label="Xem"><ExternalLink size={14} /></a>
                <button className="btn btn-sm btn-ghost" aria-label="Xóa" onClick={async () => { await api.deleteGuest(g.id); reload(); }}><Trash2 size={14} /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RsvpTab({ inv, rsvps, reload, sideLabel, csvOk, people, yes }: { inv: Invitation; rsvps: Rsvp[]; reload: () => void; sideLabel: (s: string) => string; csvOk: boolean; people: number; yes: number }) {
  const api = getApi();
  const cat = CATMAP[getTemplate(inv.template).cat];
  const [f, setF] = useState<"all" | Attending>("all");
  const [q, setQ] = useState("");
  const shown = rsvps.filter((r) => (f === "all" || r.attending === f) && (!q || `${r.name} ${r.phone}`.toLowerCase().includes(q.toLowerCase())));
  const del = async (id: string) => { await api.deleteRsvp(id); reload(); };
  return (
    <div className="mt-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5">
          {([["all", `Tất cả ${rsvps.length}`], ["yes", `Sẽ đến ${rsvps.filter((r) => r.attending === "yes").length}`], ["maybe", `Chưa chắc ${rsvps.filter((r) => r.attending === "maybe").length}`], ["no", `Không đến ${rsvps.filter((r) => r.attending === "no").length}`]] as ["all" | Attending, string][]).map(([k, l]) => (
            <button key={k} className={`chip${f === k ? " on" : ""}`} onClick={() => setF(k)}>{l}</button>
          ))}
        </div>
        <label className="relative ml-auto min-w-[160px]"><Search size={15} className="muted absolute left-3 top-1/2 -translate-y-1/2" /><input className="input !py-2 pl-9 text-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm tên, số điện thoại" aria-label="Tìm" /></label>
        <CsvGate ok={csvOk}><button className="btn btn-sm" disabled={!rsvps.length} onClick={() => download(`xac-nhan-${inv.slug}.csv`, toCsv([["Tên", "Trả lời", "Số người", "Bên", "Điện thoại", "Ghi chú", "Thời gian"], ...rsvps.map((r) => [r.name, ATT[r.attending], r.party_size, sideLabel(r.side), r.phone, r.note, fmtDateTime(r.created_at)])]))}><Download size={14} /> Tải Excel</button></CsvGate>
      </div>
      <p className="muted text-sm">{yes} nhóm sẽ đến, tổng {people} người.</p>
      {shown.length === 0 && <div className="card muted p-8 text-center">{rsvps.length ? "Không có trả lời khớp bộ lọc." : "Chưa có ai xác nhận. Gửi link cho khách để bắt đầu nhận trả lời."}</div>}
      {shown.length > 0 && (
        <>
          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="muted text-left text-xs">{["Khách", "Trả lời", "Số người", ...(cat.two ? ["Bên"] : []), "Điện thoại", "Ghi chú", "Lúc", ""].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                    <td className="px-4 py-3 font-medium">{r.name}</td>
                    <td className="px-4 py-3"><span className={`pill pill-${r.attending}`}>{ATT[r.attending]}</span></td>
                    <td className="px-4 py-3 tabular-nums">{r.attending === "no" ? "–" : r.party_size}</td>
                    {cat.two && <td className="px-4 py-3">{sideLabel(r.side)}</td>}
                    <td className="px-4 py-3 tabular-nums">{r.phone}</td>
                    <td className="max-w-[240px] px-4 py-3">{r.note}</td>
                    <td className="muted whitespace-nowrap px-4 py-3 text-xs">{fmtDateTime(r.created_at)}</td>
                    <td className="px-4 py-3"><button className="btn btn-sm btn-ghost" aria-label="Xóa" onClick={() => del(r.id)}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 md:hidden">
            {shown.map((r) => (
              <div key={r.id} className="card flex flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-2"><b>{r.name}</b><span className={`pill pill-${r.attending}`}>{ATT[r.attending]}</span></div>
                <div className="muted text-sm">{r.attending !== "no" && `${r.party_size} người`}{cat.two && sideLabel(r.side) ? ` · ${sideLabel(r.side)}` : ""}{r.phone ? ` · ${r.phone}` : ""}</div>
                {r.note && <p className="text-sm">{r.note}</p>}
                <div className="flex items-center justify-between"><small className="muted">{fmtDateTime(r.created_at)}</small><button className="btn btn-sm btn-ghost" aria-label="Xóa" onClick={() => del(r.id)}><Trash2 size={14} /></button></div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Nút tải Excel chỉ dùng được khi gói cho phép; nếu không, hiện nút dẫn tới trang nâng cấp. */
function CsvGate({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  if (ok) return <>{children}</>;
  return (
    <Link href="/nang-cap" className="btn btn-sm" title="Tính năng của gói Cao cấp">
      <Crown size={14} style={{ color: "var(--gold)" }} /> Tải Excel (gói Cao cấp)
    </Link>
  );
}
