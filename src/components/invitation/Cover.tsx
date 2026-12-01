import type { Template } from "@/lib/catalog";
import { CATMAP } from "@/lib/catalog";
import type { InvitationContent } from "@/lib/types";
import { fmtDot } from "@/lib/format";
import { Ornament } from "./Ornament";
import { Decor, Particles, Scene } from "./Decor";

/** Chữ cái đầu của tên gọi (từ cuối cùng), ví dụ "Minh Khôi" → "K". */
const initial = (s: string) => (s.trim().split(/\s+/).pop() || "").charAt(0).toUpperCase();

export function Cover({ c, t, guest, photo, scrollHint, still }: { c: InvitationContent; t: Template; guest?: string; photo?: string; scrollHint?: boolean; still?: boolean }) {
  const cat = CATMAP[t.cat];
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
      {photo ? <div className="ph" style={{ backgroundImage: `url("${photo}")` }} /> : <Scene kind={t.scene} t={t} initials={mono} />}
    </div>
  );
  const date = e0 && <div className="inv-date">{fmtDot(e0.date)}</div>;
  const sub = !cat.two && c.subtitle && <div className="inv-sub">{c.subtitle}</div>;
  const greet = guest && <div className="inv-greet">Trân trọng kính mời<b>{guest}</b></div>;
  const hint = scrollHint && <div className="inv-scroll">Kéo xuống ↓</div>;

  let body;
  switch (layout) {
    case "arch":
    case "round":
      body = (<>{media}<div className="inv-eyebrow">{cat.eyebrow}</div>{names}{sub}{date}{greet}{hint}</>);
      break;
    case "split":
      body = (<>{media}<div className="split-body"><div className="inv-eyebrow">{cat.eyebrow}</div>{names}{sub}{date}{greet}{hint}</div></>);
      break;
    case "editorial":
      body = (
        <>
          <div className="ed-top"><span>{cat.eyebrow}</span><span>{e0 ? fmtDot(e0.date) : ""}</span></div>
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
          <div className="inv-eyebrow">{cat.eyebrow}</div>
          {names}{sub}
          {e0 && <div className="min-date">{fmtDot(e0.date)}</div>}
          {greet}{hint}
        </>
      );
      break;
    case "polaroid":
      body = (
        <>
          <div className="inv-eyebrow">{cat.eyebrow}</div>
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
          <div className="inv-eyebrow">{cat.eyebrow}</div>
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
            <div className="inv-eyebrow">{cat.eyebrow}</div>
            {names}{sub}{date}{greet}
          </div>
          {hint}
        </>
      );
      break;
    case "envelope":
      body = (
        <>
          <div className="inv-eyebrow">{cat.eyebrow}</div>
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
      body = (<>{!photo && <Ornament kind={t.orn} />}<div className="inv-eyebrow">{cat.eyebrow}</div>{names}{sub}{date}{greet}{hint}</>);
  }

  return (
    <header className={`inv-cover lay-${layout}${bgPhoto ? " has-photo" : ""}`} style={bgPhoto ? { backgroundImage: `url("${photo}")` } : undefined}>
      {!bgPhoto && <Decor kind={t.decor} t={t} />}
      {layout === "frame" && <div className="frame-line" aria-hidden="true" />}
      {!still && <Particles kind={t.effect} t={t} />}
      {body}
    </header>
  );
}
