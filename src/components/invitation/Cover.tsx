import type { Template } from "@/lib/catalog";
import { CATMAP } from "@/lib/catalog";
import type { InvitationContent } from "@/lib/types";
import { WEEKDAYS, fmtDot, parseISODate } from "@/lib/format";
import { Ornament } from "./Ornament";
import { photoBg } from "@/lib/photo";
import { Glow } from "./Glow";
import { Decor, Particles, Scene } from "./Decor";

/** Chữ cái đầu của tên gọi (từ cuối cùng), ví dụ "Minh Khôi" → "K". */
/** Chữ lớn trên bìa tạp chí theo loại thiệp. */
const MAST: Record<string, string> = { cuoi: "Wedding", sinhnhat: "Birthday", thoinoi: "Baby", khaitruong: "Opening", tangia: "Home", sukien: "Gala" };
/** "2027 · 01 · 10" */
const dotYmd = (iso: string) => { const d = parseISODate(iso); return d ? `${d.getFullYear()} · ${String(d.getMonth() + 1).padStart(2, "0")} · ${String(d.getDate()).padStart(2, "0")}` : ""; };
const weekday = (iso: string) => { const d = parseISODate(iso); return d ? WEEKDAYS[d.getDay()] : ""; };

const initial = (s: string) => (s.trim().split(/\s+/).pop() || "").charAt(0).toUpperCase();

export function Cover({ c, t, guest, photo, scrollHint, still }: { c: InvitationContent; t: Template; guest?: string; photo?: string; scrollHint?: boolean; still?: boolean }) {
  const cat = CATMAP[t.cat];
  const eyebrow = t.eyebrow || cat.eyebrow;
  const e0 = c.events.find((e) => e.date);
  const layout = t.layout || "classic";
  const bgPhoto = (layout === "classic" || layout === "frame") && photo;
  const mono = cat.two ? `${initial(c.name1)}${initial(c.name2) ? "&" + initial(c.name2) : ""}` : (c.name1.trim().charAt(0) || "").toUpperCase();

  const names = (
    <h1 className="inv-names">
      {cat.two ? (
        <>
          {c.name1 || " "}
          <span className="amp">&amp;</span>
          {c.name2 || " "}
        </>
      ) : (
        c.name1 || " "
      )}
    </h1>
  );
  const media = (
    <div className="inv-media">
      {photo ? <div className="ph" style={photoBg(photo)} /> : <Scene kind={t.scene} t={t} initials={mono} />}
    </div>
  );
  const date = e0 && <div className="inv-date">{fmtDot(e0.date)}</div>;
  const sub = !cat.two && c.subtitle && <div className="inv-sub">{c.subtitle}</div>;
  const greet = guest && <div className="inv-greet">Trân trọng kính mời<b>{guest}</b></div>;
  const hint = scrollHint && <div className="inv-scroll">Kéo xuống ↓</div>;

  const when = e0 && (
    <div className="cv-when">
      <span>{weekday(e0.date)}</span><b>{fmtDot(e0.date)}</b><span>{e0.time || ""}</span>
    </div>
  );

  let body;
  switch (layout) {
    case "hero":
      body = (
        <>
          {media}
          <div className="hero-top"><span className="inv-eyebrow">{eyebrow}</span></div>
          <div className="hero-bottom">{names}{sub}{when}{greet}{hint}</div>
        </>
      );
      break;
    case "korean":
      body = (
        <>
          <div className="ko-photo">{media}</div>
          <div className="ko-label">{eyebrow}</div>
          <h1 className="ko-names">
            {cat.two ? (<><span>{c.name1 || " "}</span><i>&amp;</i><span>{c.name2 || " "}</span></>) : <span>{c.name1 || " "}</span>}
          </h1>
          {sub}
          {e0 && <div className="ko-date">{dotYmd(e0.date)}<small>{weekday(e0.date)}{e0.time ? ` · ${e0.time}` : ""}</small></div>}
          {greet}{hint}
        </>
      );
      break;
    case "magazine":
      body = (
        <>
          {media}
          <div className="mg-head">
            <div className="mg-mast" style={{ ["--mlen" as string]: (t.mast || MAST[t.cat]).length }}>{t.mast || MAST[t.cat]}</div>
            <div className="mg-issue"><span>Số đặc biệt</span><span>{e0 ? fmtDot(e0.date) : ""}</span></div>
          </div>
          <div className="mg-foot">
            <div className="inv-eyebrow">{eyebrow}</div>
            {names}{sub}{greet}{hint}
          </div>
        </>
      );
      break;
    case "lacquer":
      body = (
        <>
          <div className="lq-border" aria-hidden="true"><i /><i /><i /><i /></div>
          <Ornament kind={t.orn} />
          <div className="lq-photo">{media}</div>
          <div className="inv-eyebrow">{eyebrow}</div>
          {names}{sub}{date}{greet}{hint}
        </>
      );
      break;
    case "filmstrip":
      body = (
        <>
          <div className="inv-eyebrow">{eyebrow}</div>
          <div className="fs-strip">
            <div className="fs-frame">{media}</div>
            <div className="fs-cap"><span>{e0 ? fmtDot(e0.date) : "Save the date"}</span><span>{cat.two ? "01 ♥" : "01 ★"}</span></div>
          </div>
          {names}{sub}{greet}{hint}
        </>
      );
      break;
    case "arch":
    case "round":
      body = (<>{media}<div className="inv-eyebrow">{eyebrow}</div>{names}{sub}{date}{greet}{hint}</>);
      break;
    case "split":
      body = (<>{media}<div className="split-body"><div className="inv-eyebrow">{eyebrow}</div>{names}{sub}{date}{greet}{hint}</div></>);
      break;
    case "editorial":
      body = (
        <>
          <div className="ed-top"><span>{eyebrow}</span><span>{e0 ? fmtDot(e0.date) : ""}</span></div>
          <h1 className="ed-names">
            {cat.two ? (<><span>{c.name1 || " "}</span><em>&amp;</em><span>{c.name2 || " "}</span></>) : <span>{c.name1 || " "}</span>}
          </h1>
          {media}
          {sub}
          {greet}{hint}
        </>
      );
      break;
    case "minimal":
      body = (
        <>
          <div className="mono"><span>{mono || "♡"}</span></div>
          <div className="inv-eyebrow">{eyebrow}</div>
          {names}{sub}
          {e0 && <div className="min-date">{fmtDot(e0.date)}</div>}
          {greet}{hint}
        </>
      );
      break;
    case "polaroid":
      body = (
        <>
          <div className="inv-eyebrow">{eyebrow}</div>
          <div className="pola">
            <span className="pola-tape" aria-hidden="true" />
            {media}
            <div className="pola-cap">{e0 ? fmtDot(e0.date) : "Save the date"}</div>
          </div>
          {names}{sub}{greet}{hint}
        </>
      );
      break;
    case "stamp":
      body = (
        <>
          <div className="stamp-wrap">
            <div className="stamp">{media}</div>
            {e0 && (
              <div className="postmark" aria-hidden="true">
                <span>{fmtDot(e0.date)}</span>
              </div>
            )}
          </div>
          <div className="inv-eyebrow">{eyebrow}</div>
          {names}{sub}{date}{greet}{hint}
        </>
      );
      break;
    case "folded":
      body = (
        <>
          <div className="fold-card">
            <i className="fold-crease" aria-hidden="true" />
            {media}
            <div className="inv-eyebrow">{eyebrow}</div>
            {names}{sub}{date}{greet}
          </div>
          {hint}
        </>
      );
      break;
    case "envelope":
      body = (
        <>
          <div className="inv-eyebrow">{eyebrow}</div>
          {names}{sub}{date}{greet}
          <div className="cov-env">
            <div className="ce-back" />
            <div className="ce-card">{media}</div>
            <div className="ce-pocket" />
            <div className="ce-seal"><Ornament kind={t.orn} /></div>
          </div>
          {hint}
        </>
      );
      break;
    default: // classic, frame
      body = (<>{!photo && <Ornament kind={t.orn} />}<div className="inv-eyebrow">{eyebrow}</div>{names}{sub}{date}{greet}{hint}</>);
  }

  return (
    <header className={`inv-cover lay-${layout}${bgPhoto ? " has-photo" : ""}`}>
      {bgPhoto && <div className="cov-bg" style={photoBg(photo)} aria-hidden="true" />}
      {!bgPhoto && <Decor kind={t.decor} t={t} />}
      {layout === "frame" && <div className="frame-line" aria-hidden="true" />}
      {!still && <Glow />}
      {!still && <Particles kind={t.effect} t={t} />}
      {body}
    </header>
  );
}
