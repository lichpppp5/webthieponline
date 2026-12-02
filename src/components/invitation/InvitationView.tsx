"use client";
import { SITE } from "@/lib/site";
import { useEffect, useMemo, useRef, useState } from "react";
import { BANKMAP, CATMAP, getTemplate, monogramOf, type Template } from "@/lib/catalog";
import type { Attending, InvitationContent, Wish, CategoryId } from "@/lib/types";
import { WEEKDAYS, googleCalendarUrl, mapsUrl, parseISODate } from "@/lib/format";
import { lunarText } from "@/lib/lunar";
import { qrSvg, vietQrPayload } from "@/lib/vietqr";
import { musicBox } from "@/lib/music";
import { getApi } from "@/lib/data";
import { Cover } from "./Cover";
import { Ornament } from "./Ornament";
import { Decor, Particles } from "./Decor";
import { themeStyle } from "./theme";
import { photoBg, photoSrc } from "@/lib/photo";
import { BtnIcon, INVITE_ICON, SecHead } from "./SecIcon";
import { Glow } from "./Glow";
import { WaxMono } from "./WaxSeal";

export type ViewMode = "preview" | "sample" | "live";

interface Props {
  content: InvitationContent;
  templateId: string;
  mode: ViewMode;
  invitationId?: string;
  guest?: { id: string; name: string } | null;
  showBrand?: boolean;
}

export function InvitationView({ content: c, templateId, mode, invitationId, guest, showBrand = true }: Props) {
  const t = getTemplate(templateId);
  const cat = CATMAP[t.cat];
  const eyebrow = t.eyebrow || cat.eyebrow;
  const S = c.show;
  const events = c.events.filter((e) => e.title || e.date || e.venue);
  const e0 = events.find((e) => parseISODate(e.date));
  const photos = c.photos.filter(Boolean);
  const cover = photos[0];
  const album = photos.length > 1 ? photos.slice(1) : photos;
  const opener = t.opening || "seal";
  const withEnvelope = mode !== "preview" && S.envelope && opener !== "none";
  const [opened, setOpened] = useState(!withEnvelope);
  const [opening, setOpening] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  useSectionReveal(rootRef);
  const [playing, setPlaying] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const hasMusic = c.music.kind === "builtin" ? !!c.music.builtin : (c.music.kind === "upload" || c.music.kind === "library") && !!c.music.url;

  useEffect(() => () => musicBox().stop(), []);
  const startMusic = () => {
    if (!hasMusic) return;
    const ok = c.music.kind === "upload" || c.music.kind === "library" ? musicBox().playUrl(c.music.url) : musicBox().playBuiltin(c.music.builtin);
    setPlaying(ok);
  };
  const toggleMusic = () => {
    if (playing) { musicBox().stop(); setPlaying(false); } else startMusic();
  };
  const open = () => {
    startMusic();
    if (opener === "seal") { setOpened(true); return; }
    setOpening(true);
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => setOpened(true), reduce ? 0 : opener === "curtain" ? 1300 : 1500);
  };

  const names = cat.two ? `${c.name1} & ${c.name2}` : c.name1;
  const mono = monogramOf(c, t.cat);
  const monoEl = <WaxMono text={mono} />;
  // Số thứ tự các mục đang hiện (kiểu trang Tạp chí hiển thị 01, 02…)
  const order = ["invite", events.length > 0 && "events", e0 && (S.calendar || S.countdown) && "save", cat.two && S.story && c.story.length > 0 && "story",
    S.album && (album.length > 0 || mode !== "live") && "album", S.rsvp && "rsvp", S.wishes && "wishes", S.gift && c.banks.some((b) => b.bin && b.account) && "gift"].filter(Boolean) as string[];
  const no = (k: string) => order.indexOf(k) + 1;
  const glass = S.backdrop ?? t.skin === "glass";

  return (
    <article ref={rootRef} className={`inv tx-${t.texture || "none"} skin-${t.skin || "soft"} cat-${t.cat}${opened ? " is-open" : ""}${glass ? " glass" : ""}`} style={themeStyle(t)}>
      {glass && <Backdrop photo={photos[1] || photos[0]} />}
      {mode === "sample" && <div className="inv-banner">Thiệp mẫu · nội dung minh họa</div>}

      {withEnvelope && opener === "seal" && (
        <div className={`inv-env${opened ? " gone" : ""}`} aria-hidden={opened}>
          <Ornament kind={t.orn} />
          <div className="inv-eyebrow">{eyebrow}</div>
          <div className="inv-names" style={{ fontSize: 46 }}>{names}</div>
          {guest && <div className="inv-greet">Gửi <b>{guest.name}</b></div>}
          <button className="seal wax" onClick={open} aria-label="Mở thiệp">{mono ? monoEl : "Mở"}</button>
          <div className="inv-k" style={{ color: "inherit" }}>Chạm để mở thiệp</div>
        </div>
      )}

      {withEnvelope && opener === "envelope" && (
        <div className={`inv-env op-envelope${opening ? " opening" : ""}${opened ? " gone" : ""}`} aria-hidden={opened}>
          <Particles kind={t.effect} t={t} count={12} />
          <div className="inv-eyebrow">{eyebrow}</div>
          <div className="envl">
            <div className="envl-back" />
            <div className="envl-letter">
              <Ornament kind={t.orn} />
              <div className="inv-names">{names}</div>
            </div>
            <div className="envl-front" />
            <div className="envl-flap" />
            <button className="envl-seal wax" onClick={open} aria-label="Mở thiệp" disabled={opening}>
              {mono ? monoEl : <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3 1.7-1.8 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" /></svg>}
            </button>
          </div>
          {guest && <div className="inv-greet">Gửi <b>{guest.name}</b></div>}
          <div className="inv-k" style={{ color: "inherit" }}>Chạm vào con dấu để mở thiệp</div>
        </div>
      )}

      {withEnvelope && opener === "curtain" && (
        <div className={`inv-env op-curtain${opening ? " opening" : ""}${opened ? " gone" : ""}`} aria-hidden={opened}>
          <div className="cur cur-l" /><div className="cur cur-r" />
          <div className="cur-valance" />
          <div className="cur-center">
            <Ornament kind={t.orn} />
            <div className="inv-eyebrow">{eyebrow}</div>
            <div className="inv-names" style={{ fontSize: 46 }}>{names}</div>
            {guest && <div className="inv-greet">Gửi <b>{guest.name}</b></div>}
            <button className="seal wax" onClick={open} aria-label="Mở thiệp" disabled={opening}>{mono ? monoEl : "Mở"}</button>
            <div className="inv-k" style={{ color: "inherit" }}>Chạm để kéo rèm</div>
          </div>
        </div>
      )}

      <Cover c={c} t={t} guest={guest?.name} photo={cover} scrollHint={mode !== "preview"} />

      <section className="inv-sec">
        <SecHead icon={INVITE_ICON[t.cat]} n={no("invite")} en="Invitation" small>Lời mời</SecHead>
        {cat.two ? (
          <>
            {(c.families.a.father || c.families.a.mother || c.families.b.father || c.families.b.mother) && (
              <div className="inv-fam">
                {(["a", "b"] as const).map((k) => {
                  const f = c.families[k];
                  return (
                    <div key={k}>
                      <b>{f.label}</b>
                      {f.father && <span>{f.father}</span>}
                      {f.mother && <span>{f.mother}</span>}
                      {f.address && <span className="addr">{f.address}</span>}
                    </div>
                  );
                })}
              </div>
            )}
            <p>{c.message}</p>
            <div className="inv-couple">
              <div><small>{cat.n1}</small><strong>{c.name1}</strong></div>
              <span className="script" style={{ fontSize: 34, color: "var(--t-accent)" }}>&amp;</span>
              <div><small>{cat.n2}</small><strong>{c.name2}</strong></div>
            </div>
          </>
        ) : (
          <>
            <h2 className="inv-h">{c.name1}</h2>
            {c.subtitle && <div className="inv-sub disp">{c.subtitle}</div>}
            <p>{c.message}</p>
          </>
        )}
      </section>

      {events.length > 0 && (
        <section className="inv-sec">
          <SecHead icon="venue" n={no("events")} en="When & Where">Thời gian &amp; địa điểm</SecHead>
          {events.map((e, i) => {
            const d = parseISODate(e.date);
            const cal = googleCalendarUrl(`${e.title} · ${names}`, e.date, e.time, [e.venue, e.address].filter(Boolean).join(", "), eyebrow);
            return (
              <div className="inv-ev" key={i}>
                <h4>{e.title}</h4>
                {d && (
                  <>
                    <div className="when">
                      <span className="side">{e.time}</span>
                      <span className="d">{String(d.getDate()).padStart(2, "0")}</span>
                      <span className="side">{WEEKDAYS[d.getDay()]}</span>
                    </div>
                    <div>Tháng {d.getMonth() + 1} năm {d.getFullYear()}</div>
                    <div className="lunar">({lunarText(e.date)} âm lịch)</div>
                  </>
                )}
                {e.venue && <div className="venue">{e.venue}</div>}
                {e.address && <div className="addr">{e.address}</div>}
                <div className="acts">
                  {(e.venue || e.address) && <a className="inv-btn" href={mapsUrl(e)} target="_blank" rel="noopener noreferrer"><BtnIcon name="map" /> Chỉ đường</a>}
                  {cal && <a className="inv-btn" href={cal} target="_blank" rel="noopener noreferrer"><BtnIcon name="cal" /> Thêm vào lịch</a>}
                </div>
              </div>
            );
          })}
          {c.dressCode && <div className="inv-note">Trang phục gợi ý: <b>{c.dressCode}</b></div>}
        </section>
      )}

      {e0 && (S.calendar || S.countdown) && (
        <section className="inv-sec">
          <SecHead icon="calendar" n={no("save")} en="Save the Date" small>Lưu ngày</SecHead>
          {S.calendar && <MonthCalendar iso={e0.date} />}
          {S.countdown && <Countdown iso={e0.date} time={e0.time} />}
        </section>
      )}

      {cat.two && S.story && c.story.length > 0 && (
        <section className="inv-sec">
          <SecHead icon="story" n={no("story")} en="Our Story">Chuyện của chúng mình</SecHead>
          <div className="inv-story">
            {c.story.map((s, i) => (
              <div key={i}><small>{s.date}</small><b>{s.title}</b><p>{s.text}</p></div>
            ))}
          </div>
        </section>
      )}

      {S.album && (album.length > 0 || mode !== "live") && (
        <section className="inv-sec">
          <SecHead icon="album" n={no("album")} en="Gallery">Album</SecHead>
          <div className={`inv-album alb-${t.album || "grid"}`}>
            {album.length > 0
              ? album.map((p, i) => <button key={i} className="a" onClick={() => setLightbox(p)} aria-label={`Xem ảnh ${i + 1}`}><span className="a-ph" style={photoBg(p)} /></button>)
              : [0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="a fake" style={{ background: `linear-gradient(${120 + i * 40}deg, ${t.accent}, ${t.gold} ${50 + i * 8}%, ${t.paper})` }}>Ảnh của bạn</div>
                ))}
          </div>
        </section>
      )}

      {S.rsvp && <RsvpSection t={t} c={c} mode={mode} invitationId={invitationId} guest={guest} n={no("rsvp")} />}
      {S.wishes && <WishesSection mode={mode} invitationId={invitationId} guestName={guest?.name} to={cat.wishTo} n={no("wishes")} cat={t.cat} />}

      {S.gift && c.banks.some((b) => b.bin && b.account) && (
        <section className="inv-sec">
          <SecHead icon="gift" n={no("gift")} en={cat.two ? "Wedding Gift" : "Gift"}>{cat.gift}</SecHead>
          <p>Bấm để xem mã QR, quét bằng ứng dụng ngân hàng bất kỳ.</p>
          <div className="inv-gifts">
            {c.banks.filter((b) => b.bin && b.account).map((b, i) => (
              <GiftCard key={i} label={b.label} bin={b.bin} account={b.account} holder={b.holder} note={cat.two ? "Mung cuoi" : "Chuc mung"} />
            ))}
          </div>
        </section>
      )}

      <footer className="inv-end">
        <Decor kind={t.decor} t={t} />
        <Glow sweep={false} />
        <Particles kind={t.effect} t={t} count={10} />
        <Ornament kind={t.orn} />
        <p>{c.closing}</p>
        <div className="inv-names">{names}</div>
        {showBrand && <a className="inv-brand" href="/">Tạo thiệp online miễn phí tại {SITE.domain}</a>}
      </footer>

      {mode === "live" && hasMusic && opened && (
        <button className={`inv-music${playing ? " on" : ""}`} onClick={toggleMusic} aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 18a3 3 0 1 1-2-2.83V5l12-2v11a3 3 0 1 1-2-2.83V6.2L9 7.7z" /></svg>
        </button>
      )}
      {lightbox && (
        <div className="inv-lightbox" onClick={() => setLightbox(null)} role="dialog" aria-label="Ảnh">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoSrc(lightbox)} alt="" />
        </div>
      )}
    </article>
  );
}

function MonthCalendar({ iso }: { iso: string }) {
  const d = parseISODate(iso)!;
  const y = d.getFullYear(), m = d.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  return (
    <div className="inv-cal">
      <div className="mh">Tháng {m + 1} · {y}</div>
      <div className="g">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((w) => <span key={w} className="wd">{w}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={"e" + i} />)}
        {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === d.getDate() ? "hit" : ""}>{i + 1}</span>)}
      </div>
    </div>
  );
}

function Countdown({ iso, time }: { iso: string; time: string }) {
  const target = useMemo(() => {
    const d = parseISODate(iso)!;
    const [hh, mm] = (time || "00:00").split(":").map(Number);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh || 0, mm || 0);
  }, [iso, time]);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const iv = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);
  const ms = Math.max(0, +target - (now ?? +target));
  const v = [
    [Math.floor(ms / 864e5), "ngày"],
    [Math.floor(ms / 36e5) % 24, "giờ"],
    [Math.floor(ms / 6e4) % 60, "phút"],
    [Math.floor(ms / 1e3) % 60, "giây"],
  ] as const;
  return (
    <div className="inv-cd" aria-label="Đếm ngược">
      {v.map(([n, l]) => <div key={l}><b>{n}</b><small>{l}</small></div>)}
    </div>
  );
}

function GiftCard({ label, bin, account, holder, note }: { label: string; bin: string; account: string; holder: string; note: string }) {
  const svg = useMemo(() => qrSvg(vietQrPayload(bin, account, note)), [bin, account, note]);
  const [copied, setCopied] = useState(false);
  // Mã QR và số tài khoản ẩn sau một nút bấm cho lịch sự, khách muốn gửi quà mới mở.
  const [open, setOpen] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(account); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  };
  return (
    <div className={`inv-gift${open ? " open" : ""}`}>
      <small>{label || "Tài khoản"}</small>
      {!open ? (
        <>
          <div className="gift-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" /></svg></div>
          <button className="inv-btn fill" type="button" onClick={() => setOpen(true)} aria-expanded={false}>Mở mã QR mừng</button>
        </>
      ) : (
        <div className="gift-body">
          <div className="qr" dangerouslySetInnerHTML={{ __html: svg }} />
          <div>{BANKMAP[bin] || ""}</div>
          <code>{account}</code>
          <div style={{ fontSize: 13 }}>{holder}</div>
          <button className="inv-btn" type="button" onClick={copy}>{copied ? "Đã sao chép" : "Sao chép số tài khoản"}</button>
        </div>
      )}
    </div>
  );
}

function RsvpSection({ t, c, mode, invitationId, guest, n }: { t: Template; c: InvitationContent; mode: ViewMode; invitationId?: string; guest?: { id: string; name: string } | null; n: number }) {
  const cat = CATMAP[t.cat];
  const [name, setName] = useState(guest?.name || "");
  const [att, setAtt] = useState<Attending>("yes");
  const [size, setSize] = useState(1);
  const [side, setSide] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  // Câu trả lời đã gửi từ trình duyệt này (vé để sửa lại, không tạo dòng mới).
  type Saved = { id?: string; token?: string; att?: Attending; size?: number; name?: string };
  const [saved, setSaved] = useState<Saved | null>(null);
  const [editing, setEditing] = useState(false);
  const sending = useRef(false);
  const key = `loimoi-rsvp-${invitationId}${guest?.id ? `-${guest.id}` : ""}`;
  useEffect(() => { if (guest?.name) setName(guest.name); }, [guest?.name]);
  useEffect(() => {
    if (!invitationId) return;
    try {
      const raw = localStorage.getItem(key) || localStorage.getItem(`loimoi-rsvp-${invitationId}`);
      if (!raw) return;
      const v: Saved = raw === "1" ? {} : JSON.parse(raw);
      setSaved(v);
      if (v.name) setName(v.name);
      if (v.att) setAtt(v.att);
      if (v.size) setSize(v.size);
    } catch {}
  }, [key, invitationId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode !== "live" || !invitationId) {
      setMsg(mode === "sample" ? "Đây là thiệp mẫu. Tạo thiệp của bạn để nhận xác nhận thật." : "Bản xem trước: khách sẽ gửi xác nhận tại đây.");
      return;
    }
    if (sending.current) return; // chặn bấm hai lần liên tiếp
    sending.current = true; setBusy(true); setMsg("");
    try {
      const prev = saved?.id && saved?.token ? { id: saved.id, token: saved.token } : null;
      const ticket = await getApi().submitRsvp({ invitation_id: invitationId, guest_id: guest?.id || null, name: name.trim(), attending: att, party_size: att === "no" ? 0 : size, side, phone: phone.trim(), note: note.trim() }, prev);
      const v: Saved = { ...ticket, att, size: att === "no" ? 0 : size, name: name.trim() };
      try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
      setSaved(v); setEditing(false);
      setMsg(att === "no" ? "Cảm ơn bạn đã báo. Tiếc là bạn không đến được." : "Cảm ơn bạn! Hẹn gặp bạn nhé.");
    } catch (err) {
      setMsg("Chưa gửi được: " + (err as Error).message);
    }
    sending.current = false; setBusy(false);
  };
  const ATT_LABEL: Record<Attending, string> = { yes: "Sẽ đến", maybe: "Chưa chắc", no: "Không thể đến" };
  if (saved && !editing) {
    return (
      <section className="inv-sec">
        <SecHead icon="rsvp" n={n} en="RSVP">Xác nhận tham dự</SecHead>
        <div className="inv-rsvp-done" role="status">
          <span className="ok" aria-hidden="true">✓</span>
          <b>Bạn đã xác nhận</b>
          {saved.att && <span>{saved.name ? `${saved.name} · ` : ""}{ATT_LABEL[saved.att]}{saved.att !== "no" && saved.size ? ` · ${saved.size} người` : ""}</span>}
          {msg && <span className="inv-note">{msg}</span>}
        </div>
        <button className="inv-btn fill" type="button" disabled aria-disabled="true">✓ Đã xác nhận</button>
        <button className="inv-link" type="button" onClick={() => { setEditing(true); setMsg(""); }}>Đổi câu trả lời</button>
      </section>
    );
  }
  const opts: [Attending, string][] = [["yes", "Sẽ đến"], ["maybe", "Chưa chắc"], ["no", "Không thể đến"]];
  return (
    <section className="inv-sec">
      <SecHead icon="rsvp" n={n} en="RSVP">Xác nhận tham dự</SecHead>
      <p>{cat.rsvp}</p>
      {editing && <div className="inv-note">Sửa câu trả lời rồi bấm Cập nhật. Câu trả lời cũ sẽ được thay, không bị gửi trùng.</div>}
      <form className="inv-form" onSubmit={submit}>
        <input required maxLength={100} placeholder="Tên của bạn" value={name} onChange={(e) => setName(e.target.value)} aria-label="Tên của bạn" />
        <div className="opts" role="radiogroup" aria-label="Bạn có tham dự không">
          {opts.map(([v, l]) => (
            <label key={v} className={att === v ? "on" : ""}>
              <input type="radio" name="att" value={v} checked={att === v} onChange={() => setAtt(v)} /> {l}
            </label>
          ))}
        </div>
        {att !== "no" && (
          <select value={size} onChange={(e) => setSize(+e.target.value)} aria-label="Số người">
            {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n} người</option>)}
          </select>
        )}
        {cat.two && (
          <select value={side} onChange={(e) => setSide(e.target.value)} aria-label="Bạn là khách của">
            <option value="">Bạn là khách của…</option>
            <option value="a">{c.families.a.label || "Nhà trai"}</option>
            <option value="b">{c.families.b.label || "Nhà gái"}</option>
          </select>
        )}
        <input maxLength={20} inputMode="tel" placeholder="Số điện thoại (không bắt buộc)" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Số điện thoại" />
        <textarea maxLength={500} placeholder="Ghi chú cho gia chủ (không bắt buộc)" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Ghi chú" />
        <button className="inv-btn fill" type="submit" disabled={busy}>{busy ? "Đang gửi…" : editing ? "Cập nhật xác nhận" : "Gửi xác nhận"}</button>
        {editing && <button className="inv-link" type="button" onClick={() => setEditing(false)}>Huỷ, giữ câu trả lời cũ</button>}
        {msg && <div className="inv-note" role="status">{msg}</div>}
      </form>
    </section>
  );
}

/** Lời chúc minh hoạ (chỉ hiện ở bản xem trước / thiệp mẫu), đúng với từng dịp. */
const SAMPLE_WISHES_BY_CAT: Record<CategoryId, [string, string][]> = {
  cuoi: [
    ["Lan Anh", "Chúc hai bạn trăm năm hạnh phúc, sớm có tin vui nhé!"],
    ["Đức & Mai", "Mừng ngày vui của hai bạn. Hẹn gặp ở tiệc!"],
    ["Cô Hoa", "Chúc hai con đầu bạc răng long, luôn thương yêu và nhường nhịn nhau."],
  ],
  sinhnhat: [
    ["Minh Thư", "Chúc mừng sinh nhật! Tuổi mới thật nhiều niềm vui và sức khoẻ nhé."],
    ["Hoàng Nam", "Happy birthday! Chúc mọi điều ước đều thành hiện thực."],
    ["Nhóm bạn cấp 3", "Sinh nhật vui vẻ, hẹn tối nay quẩy hết mình!"],
  ],
  thoinoi: [
    ["Bác Ba", "Chúc bé hay ăn chóng lớn, ngoan ngoãn và luôn khoẻ mạnh."],
    ["Cô Thảo", "Mừng bé tròn một tuổi! Chúc bé bốc được món đồ thật may mắn."],
    ["Anh chị Tuấn", "Chúc gia đình mình luôn đầy ắp tiếng cười cùng bé yêu."],
  ],
  khaitruong: [
    ["Anh Phong", "Chúc mừng khai trương! Chúc cửa hàng đắt khách, buôn may bán đắt."],
    ["Công ty Minh Long", "Khai trương hồng phát, vạn sự như ý, tiền vào như nước."],
    ["Chị Ngọc", "Chúc mọi việc thuận buồm xuôi gió, sớm có thật nhiều khách quen."],
  ],
  tangia: [
    ["Anh Khoa", "Chúc mừng tân gia! Chúc gia đình nhà mới thêm ấm áp, an khang."],
    ["Chị Hương", "Nhà mới, niềm vui mới. Chúc cả nhà luôn mạnh khoẻ, bình an."],
    ["Hàng xóm cũ", "Chúc gia chủ an cư lạc nghiệp, mọi điều tốt lành."],
  ],
  sukien: [
    ["Phòng Kinh doanh", "Chúc chương trình thành công tốt đẹp!"],
    ["Anh Dũng", "Cảm ơn ban tổ chức đã mời. Hẹn gặp mọi người tại sự kiện."],
    ["Chị Lan", "Chúc một buổi tối thật vui và nhiều kỷ niệm đẹp."],
  ],
};
const sampleWishes = (cat: CategoryId): Wish[] =>
  SAMPLE_WISHES_BY_CAT[cat].map(([name, message], i) => ({ id: `s${i}`, invitation_id: "", name, message, hidden: false, created_at: "" }));

function WishesSection({ mode, invitationId, guestName, to, n, cat }: { mode: ViewMode; invitationId?: string; guestName?: string; to: string; n: number; cat: CategoryId }) {
  const [list, setList] = useState<Wish[]>(mode === "live" ? [] : sampleWishes(cat));
  useEffect(() => { if (mode !== "live") setList(sampleWishes(cat)); }, [mode, cat]);
  const [name, setName] = useState(guestName || "");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  useEffect(() => { if (guestName) setName(guestName); }, [guestName]);
  useEffect(() => {
    alive.current = true;
    if (mode !== "live" || !invitationId) return;
    const load = () => getApi().listPublicWishes(invitationId).then((w) => alive.current && setList(w)).catch(() => {});
    load();
    const iv = setInterval(load, 20000);
    return () => { alive.current = false; clearInterval(iv); };
  }, [mode, invitationId]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode !== "live" || !invitationId) { setMsg("Đây là bản xem trước, lời chúc chưa được gửi."); return; }
    setBusy(true); setMsg("");
    try {
      await getApi().submitWish(invitationId, name.trim(), text.trim());
      setText("");
      setMsg("Đã gửi lời chúc. Cảm ơn bạn!");
      setList(await getApi().listPublicWishes(invitationId));
    } catch (err) { setMsg("Chưa gửi được: " + (err as Error).message); }
    setBusy(false);
  };
  return (
    <section className="inv-sec">
      <SecHead icon="wishes" n={n} en="Wishes">Sổ lưu bút</SecHead>
      <p>Gửi vài lời chúc tới {to}.</p>
      <form className="inv-form" onSubmit={submit}>
        <input required maxLength={100} placeholder="Tên của bạn" value={name} onChange={(e) => setName(e.target.value)} aria-label="Tên của bạn" />
        <textarea required maxLength={1000} placeholder="Lời chúc của bạn" value={text} onChange={(e) => setText(e.target.value)} aria-label="Lời chúc" />
        <button className="inv-btn fill" type="submit" disabled={busy}>{busy ? "Đang gửi…" : "Gửi lời chúc"}</button>
        {msg && <div className="inv-note" role="status">{msg}</div>}
      </form>
      <div className="inv-wishes">
        {list.length === 0 && <div className="inv-note">Chưa có lời chúc nào. Hãy là người đầu tiên!</div>}
        {list.map((w) => (
          <div className="inv-wish" key={w.id}><b>{w.name}</b><p>{w.message}</p></div>
        ))}
      </div>
    </section>
  );
}

/** Các phần của thiệp hiện dần khi cuộn tới. Phần đang thấy sẵn không bị ẩn. */
function useSectionReveal(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>(".inv-sec, .inv-end"));
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("sec-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return;
      el.classList.add("sec-wait");
      io.observe(el);
    });
    const safety = setTimeout(() => els.forEach((el) => el.classList.add("sec-in")), 60000);
    return () => { io.disconnect(); clearTimeout(safety); };
  }, [ref]);
}

/**
 * Nền phía sau toàn thiệp: ảnh của thiệp làm mờ mạnh (đứng yên khi cuộn, trôi rất chậm) + đốm sáng.
 * Thiệp chưa có ảnh: các quầng màu theo màu của mẫu. Chỉ làm mờ một lớp này nên nhẹ trên điện thoại.
 */
function Backdrop({ photo }: { photo?: string }) {
  return (
    <div className="inv-backdrop" aria-hidden="true">
      {photo ? <div className="bd-ph" style={photoBg(photo)} /> : <div className="bd-aurora"><i /><i /><i /></div>}
      <div className="bd-tint" />
      <Glow sweep={false} />
    </div>
  );
}
