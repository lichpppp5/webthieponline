"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Copy, Crown, Download, Eye, EyeOff, Link2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { PLAN_LABEL, limitsOf, planOf } from "@/lib/plans";
import { useSettings } from "@/lib/useSettings";
import { getApi } from "@/lib/data";
import type { Guest, Invitation, Rsvp, Wish } from "@/lib/types";
import { CATMAP, getTemplate } from "@/lib/catalog";
import { fmtDateTime, fmtLong, toCsv } from "@/lib/format";
import { qrSvg } from "@/lib/vietqr";
import { SITE } from "@/lib/site";
import { useAuth } from "@/components/site/AuthProvider";
import { copyText, useToast } from "@/components/site/Toast";
import { DemoBanner } from "@/components/site/DemoBanner";

type Tab = "tong-quan" | "khach" | "xac-nhan" | "loi-chuc";

function siteBase() {
  if (typeof window === "undefined") return SITE.url;
  return process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
}
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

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
    return {
      yes: yes.length,
      people: yes.reduce((s, r) => s + (r.party_size || 1), 0),
      maybe: rsvps.filter((r) => r.attending === "maybe").length,
      no: rsvps.filter((r) => r.attending === "no").length,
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
  const sideLabel = (s: string) => (s === "a" ? c.families.a.label : s === "b" ? c.families.b.label : "");

  const togglePublish = async () => {
    const next = inv.status === "published" ? "draft" : "published";
    try { setInv(await api.updateInvitation(inv.id, { status: next })); toast(next === "published" ? "Đã phát hành thiệp" : "Đã chuyển về nháp"); }
    catch (e) { toast((e as Error).message); }
  };

  const TABS: [Tab, string, number?][] = [["tong-quan", "Tổng quan"], ["khach", "Khách mời", guests.length], ["xac-nhan", "Xác nhận", rsvps.length], ["loi-chuc", "Lời chúc", wishes.length]];

  return (
    <div className="container-x py-8">
      <Link href="/bang-dieu-khien" className="muted inline-flex items-center gap-1 text-sm hover:underline"><ArrowLeft size={14} /> Thiệp của tôi</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="muted text-sm">{cat.label} · mẫu {t.name}{e0 ? ` · ${fmtLong(e0.date)}` : ""}</p>
          <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">{title}</h1>
          <span className={`pill mt-2 ${planOf(inv) === "free" ? "" : "pill-maybe"}`} style={planOf(inv) === "free" ? { background: "var(--soft)", color: "var(--muted)" } : undefined}>
            {planOf(inv) !== "free" && <Crown size={12} className="mr-1" />}Gói {PLAN_LABEL[planOf(inv)]}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {planOf(inv) === "free" && <Link href={`/nang-cap/${inv.id}`} className="btn"><Crown size={16} style={{ color: "var(--gold)" }} /> Nâng cấp</Link>}
          <Link href={`/t/${inv.slug}`} target="_blank" className="btn"><Eye size={16} /> Xem thiệp</Link>
          <Link href={`/soan-thiep/${inv.id}`} className="btn"><Pencil size={16} /> Sửa thiệp</Link>
          <button className={`btn ${inv.status === "published" ? "" : "btn-primary"}`} onClick={togglePublish}>{inv.status === "published" ? "Chuyển về nháp" : "Phát hành"}</button>
        </div>
      </div>
      <div className="mt-5"><DemoBanner /></div>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b" style={{ borderColor: "var(--line)" }} role="tablist">
        {TABS.map(([k, l, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition" style={{ borderColor: tab === k ? "var(--accent)" : "transparent", color: tab === k ? "var(--fg)" : "var(--muted)" }}>
            {l}{n !== undefined && <span className="muted ml-1.5 font-normal">{n}</span>}
          </button>
        ))}
      </div>

      {tab === "tong-quan" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[["Sẽ đến", stats.yes], ["Tổng số khách", stats.people], ["Chưa chắc", stats.maybe], ["Không đến", stats.no]].map(([l, n]) => (
                <div key={l} className="card p-4"><div className="font-display text-3xl font-bold tabular-nums">{n}</div><div className="muted text-xs">{l}</div></div>
              ))}
            </div>
            <div className="card flex flex-col gap-3 p-5">
              <h2 className="font-semibold">Link chung</h2>
              {inv.status !== "published" && <p className="text-sm" style={{ color: "#a86d00" }}>Thiệp đang là nháp. Bấm Phát hành để khách mở được link.</p>}
              <div className="flex min-w-0 items-center gap-2 rounded-xl px-3 py-2" style={{ background: "var(--bg)" }}>
                <Link2 size={16} className="muted shrink-0" />
                <code className="min-w-0 flex-1 truncate text-sm">{link}</code>
                <button className="btn btn-sm btn-primary" onClick={() => copyText(link, toast, "Đã sao chép link")}><Copy size={14} /> Sao chép</button>
              </div>
              <p className="hint">Gửi link này vào nhóm Zalo, Facebook. Muốn thiệp ghi tên từng người, tạo link riêng ở tab Khách mời.</p>
            </div>
            <div className="card grid gap-4 p-5 sm:grid-cols-3">
              <div><div className="muted text-xs">Lượt xem</div><div className="text-xl font-semibold tabular-nums">{inv.views}</div></div>
              <div><div className="muted text-xs">Link riêng đã tạo</div><div className="text-xl font-semibold tabular-nums">{guests.length}</div></div>
              <div><div className="muted text-xs">Lời chúc</div><div className="text-xl font-semibold tabular-nums">{wishes.length}</div></div>
            </div>
          </div>
          <div className="card flex flex-col items-center gap-3 p-5 text-center">
            <h2 className="font-semibold">Mã QR của thiệp</h2>
            <div className="w-48 rounded-xl bg-white p-3" dangerouslySetInnerHTML={{ __html: qrSvg(link) }} />
            <p className="hint max-w-xs">In mã này lên thiệp giấy hoặc bảng chào ở tiệc để khách quét và gửi lời chúc.</p>
          </div>
        </div>
      )}

      {tab === "khach" && <GuestsTab inv={inv} guests={guests} reload={load} guestLink={guestLink} />}

      {tab === "xac-nhan" && (
        <div className="mt-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="muted text-sm">{stats.yes} nhóm sẽ đến, tổng {stats.people} người.</p>
            <CsvGate inv={inv} ok={limitsOf(settings, planOf(inv)).exportCsv}><button className="btn btn-sm" disabled={!rsvps.length} onClick={() => download(`xac-nhan-${inv.slug}.csv`, toCsv([["Tên", "Trả lời", "Số người", "Bên", "Điện thoại", "Ghi chú", "Thời gian"], ...rsvps.map((r) => [r.name, { yes: "Sẽ đến", no: "Không đến", maybe: "Chưa chắc" }[r.attending], r.party_size, sideLabel(r.side), r.phone, r.note, fmtDateTime(r.created_at)])]))}><Download size={14} /> Tải Excel (CSV)</button></CsvGate>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="muted text-left text-xs">{["Khách", "Trả lời", "Số người", ...(cat.two ? ["Bên"] : []), "Điện thoại", "Ghi chú", "Lúc", ""].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {rsvps.length === 0 && <tr><td colSpan={8} className="muted px-4 py-8 text-center">Chưa có ai xác nhận. Gửi link cho khách để bắt đầu nhận trả lời.</td></tr>}
                {rsvps.map((r) => (
                  <tr key={r.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                    <td className="px-4 py-3 font-medium">{r.name}</td>
                    <td className="px-4 py-3"><span className={`pill pill-${r.attending}`}>{{ yes: "Sẽ đến", no: "Không đến", maybe: "Chưa chắc" }[r.attending]}</span></td>
                    <td className="px-4 py-3 tabular-nums">{r.attending === "no" ? "–" : r.party_size}</td>
                    {cat.two && <td className="px-4 py-3">{sideLabel(r.side)}</td>}
                    <td className="px-4 py-3 tabular-nums">{r.phone}</td>
                    <td className="max-w-[240px] px-4 py-3">{r.note}</td>
                    <td className="muted whitespace-nowrap px-4 py-3 text-xs">{fmtDateTime(r.created_at)}</td>
                    <td className="px-4 py-3"><button className="btn btn-sm btn-ghost" aria-label="Xóa" onClick={async () => { await api.deleteRsvp(r.id); load(); }}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "loi-chuc" && (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {wishes.length === 0 && <div className="card muted p-8 text-center md:col-span-2">Chưa có lời chúc nào.</div>}
          {wishes.map((w) => (
            <div key={w.id} className={`card flex flex-col gap-2 p-4 ${w.hidden ? "opacity-60" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <b>{w.name}</b>
                <span className="muted text-xs">{fmtDateTime(w.created_at)}</span>
              </div>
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

function GuestsTab({ inv, guests, reload, guestLink }: { inv: Invitation; guests: Guest[]; reload: () => void; guestLink: (g: Guest) => string }) {
  const toast = useToast();
  const api = getApi();
  const cat = CATMAP[getTemplate(inv.template).cat];
  const groups = cat.two ? [inv.content.families.a.label || "Nhà trai", inv.content.families.b.label || "Nhà gái", "Bạn bè", "Đồng nghiệp"] : ["Gia đình", "Bạn bè", "Đồng nghiệp", "Khách hàng"];
  const [names, setNames] = useState("");
  const [group, setGroup] = useState(groups[0]);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = names.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 200);
    if (!list.length) return;
    setBusy(true);
    try { for (const n of list) await api.addGuest(inv.id, n, group); setNames(""); toast(`Đã tạo ${list.length} link riêng`); reload(); }
    catch (x) { toast("Chưa tạo được: " + (x as Error).message); }
    setBusy(false);
  };
  const shown = guests.filter((g) => !filter || g.group_name === filter);
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
      <form onSubmit={add} className="card flex h-fit flex-col gap-4 p-5">
        <h2 className="flex items-center gap-2 font-semibold"><Users size={18} /> Thêm khách mời</h2>
        <label className="label" htmlFor="g-names">Tên hiển thị trên thiệp, mỗi dòng một khách
          <textarea id="g-names" className="input min-h-[140px]" value={names} onChange={(e) => setNames(e.target.value)} placeholder={"Anh Tuấn và gia đình\nChị Mai và người thương\nBác Hùng"} />
        </label>
        <label className="label" htmlFor="g-group">Nhóm
          <select id="g-group" className="input" value={group} onChange={(e) => setGroup(e.target.value)}>{groups.map((g) => <option key={g}>{g}</option>)}</select>
        </label>
        <button className="btn btn-primary" disabled={busy || !names.trim()}><Plus size={16} /> Tạo link riêng</button>
      </form>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Lọc nhóm">
            <option value="">Tất cả nhóm ({guests.length})</option>
            {Array.from(new Set(guests.map((g) => g.group_name))).map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <button className="btn btn-sm ml-auto" disabled={!shown.length} onClick={() => download(`link-khach-${inv.slug}.csv`, toCsv([["Tên", "Nhóm", "Link"], ...shown.map((g) => [g.name, g.group_name, guestLink(g)])]))}><Download size={14} /> Tải danh sách link</button>
        </div>
        {shown.length === 0 && <div className="card muted p-8 text-center">Chưa có khách nào. Thêm tên bên trái để tạo link riêng.</div>}
        {shown.map((g) => (
          <div key={g.id} className="card flex min-w-0 items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{g.name}</div>
              <div className="muted truncate text-xs">{g.group_name} · {guestLink(g)}</div>
            </div>
            <button className="btn btn-sm" onClick={() => copyText(guestLink(g), toast, `Đã sao chép link của ${g.name}`)}><Copy size={14} /> <span className="hidden sm:inline">Sao chép</span></button>
            <a className="btn btn-sm btn-ghost" href={guestLink(g)} target="_blank" rel="noreferrer" aria-label="Xem"><Eye size={14} /></a>
            <button className="btn btn-sm btn-ghost" aria-label="Xóa" onClick={async () => { await api.deleteGuest(g.id); reload(); }}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Nút tải Excel chỉ dùng được khi gói của thiệp cho phép; nếu không, hiện nút dẫn tới trang nâng cấp. */
function CsvGate({ inv, ok, children }: { inv: Invitation; ok: boolean; children: React.ReactNode }) {
  if (ok) return <>{children}</>;
  return (
    <Link href={`/nang-cap/${inv.id}`} className="btn btn-sm" title="Tính năng của gói Cao cấp">
      <Crown size={14} style={{ color: "var(--gold)" }} /> Tải Excel (gói Cao cấp)
    </Link>
  );
}
