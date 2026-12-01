import type { CSSProperties } from "react";
import type { Decor as DecorKind, Effect, Scene as SceneKind, Template } from "@/lib/catalog";

/* Số ngẫu nhiên cố định theo chỉ số, để server và trình duyệt vẽ giống nhau. */
/** Làm tròn tọa độ để server và trình duyệt in ra cùng một chuỗi số. */
const r2 = (n: number) => Math.round(n * 100) / 100;
const rnd = (i: number, n: number) => Math.round(((((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1) * 1000) / 1000;

/* ================= Hình trang trí góc / viền ================= */

function FloralCorner({ t }: { t: Template }) {
  const flowers: [number, number, number][] = [[34, 30, 13], [72, 18, 9], [20, 70, 9], [58, 52, 6]];
  const leaves: [number, number, number][] = [[50, 22, -20], [90, 26, 10], [26, 50, 60], [16, 96, 80], [44, 74, 40], [104, 14, -10]];
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true">
      <path d="M2 2C40 10 80 6 128 4M2 2C10 40 6 80 4 128" fill="none" stroke={t.gold} strokeWidth="1.4" opacity=".7" />
      {leaves.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="11" ry="4.5" transform={`rotate(${r} ${x} ${y})`} fill={t.gold} opacity=".55" />
      ))}
      {flowers.map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} rx={r * 0.55} ry={r} cy={-r * 0.8} transform={`rotate(${a + i * 17})`} fill={t.accent} opacity={0.5 + (i % 2) * 0.25} />
          ))}
          <circle r={r * 0.35} fill={t.gold} />
        </g>
      ))}
    </svg>
  );
}

function LeafBranch({ t }: { t: Template }) {
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true">
      <path d="M4 4C40 30 70 70 96 132" fill="none" stroke={t.gold} strokeWidth="1.6" opacity=".8" />
      {Array.from({ length: 9 }, (_, i) => {
        const k = i / 9;
        const x = r2(4 + 92 * k + 4 * Math.sin(k * 3)), y = r2(4 + 128 * k * k * 0.6 + 50 * k);
        return (
          <g key={i} opacity={0.55 + (i % 3) * 0.12}>
            <ellipse cx={x + 10} cy={y - 4} rx="9" ry="5.5" transform={`rotate(-28 ${x + 10} ${y - 4})`} fill={t.gold} />
            <ellipse cx={x - 8} cy={y + 6} rx="9" ry="5.5" transform={`rotate(32 ${x - 8} ${y + 6})`} fill={t.gold} />
          </g>
        );
      })}
    </svg>
  );
}

function GoldCorner({ t }: { t: Template }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke={t.gold} strokeWidth="1.3">
      <path d="M6 94V6h88" />
      <path d="M14 94V14h80" opacity=".6" />
      <path d="M6 40c18 0 34-16 34-34" />
      <path d="M6 26c10 0 20-10 20-20" opacity=".7" />
      <path d="M22 22l8 8-8 8-8-8z" fill={t.gold} stroke="none" />
    </svg>
  );
}

export function Decor({ kind, t }: { kind?: DecorKind; t: Template }) {
  if (!kind || kind === "none") return null;
  if (kind === "border") return <div className="dec-border" aria-hidden="true"><i /><i /><i /><i /></div>;
  const C = kind === "floral" ? FloralCorner : kind === "leaves" ? LeafBranch : GoldCorner;
  const all = kind === "gold";
  return (
    <div className={`dec dec-${kind}`} aria-hidden="true">
      <span className="c tl"><C t={t} /></span>
      <span className="c br"><C t={t} /></span>
      {(all || kind === "leaves") && <span className="c tr"><C t={t} /></span>}
      {all && <span className="c bl"><C t={t} /></span>}
    </div>
  );
}

/* ================= Hiệu ứng bay (thuần CSS) ================= */

const CONFETTI = ["#ff5a7a", "#ffc93c", "#4cc9f0", "#7b5cff", "#2ec27e", "#ff8a3d"];

export function Particles({ kind, t, count = 16 }: { kind?: Effect; t: Template; count?: number }) {
  if (!kind || kind === "none") return null;
  const twinkle = kind === "sparkle" || kind === "stars";
  const n = kind === "sparkle" ? Math.round(count * 1.2) : kind === "stars" ? Math.round(count * 2.2) : count;
  return (
    <div className={`fx fx-${kind}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const size = kind === "stars" ? 2 + rnd(i, 2) * 3.5 : kind === "snow" ? 4 + rnd(i, 2) * 6 : kind === "sparkle" ? 6 + rnd(i, 2) * 10 : kind === "confetti" ? 6 + rnd(i, 2) * 6 : 9 + rnd(i, 2) * 10;
        const st: CSSProperties = {
          left: `${rnd(i, 1) * 100}%`,
          width: size, height: kind === "confetti" ? size * 0.45 : size,
          animationDuration: `${(twinkle ? 2 : 7) + rnd(i, 3) * (twinkle ? 3 : 7)}s`,
          animationDelay: `${-rnd(i, 4) * 12}s`,
          ["--dx" as string]: `${Math.round(rnd(i, 5) * 70 - 35)}px`,
          color: kind === "confetti" ? CONFETTI[i % CONFETTI.length] : kind === "snow" || (kind === "stars" && i % 4) ? "#ffffff" : i % 3 === 0 ? t.gold : t.accent,
        };
        if (twinkle) st.top = `${rnd(i, 6) * 100}%`;
        return <span key={i} style={st}>{shape(kind)}</span>;
      })}
    </div>
  );
}

function shape(kind: Effect) {
  switch (kind) {
    case "hearts":
      return <svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3 1.7-1.8 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" /></svg>;
    case "blossom":
      return (
        <svg viewBox="-12 -12 24 24">
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} rx="4.2" ry="6.5" cy="-5.5" transform={`rotate(${a})`} fill="currentColor" opacity=".85" />)}
          <circle r="2.4" fill="#fff6c8" />
        </svg>
      );
    case "sparkle":
      return <svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 0l2.2 9.8L24 12l-9.8 2.2L12 24l-2.2-9.8L0 12l9.8-2.2z" /></svg>;
    case "snow":
    case "confetti":
    case "stars":
      return null;
    default: // petals
      return <svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2c4 3.5 6 7 6 10.5A6 6 0 0 1 12 22a6 6 0 0 1-6-9.5C6 9 8 5.5 12 2z" opacity=".85" /></svg>;
  }
}


/* ---------- Hình vẽ dùng lại trong tranh minh họa ---------- */

/** Cô dâu chú rể đứng cạnh nhau (dáng phẳng, đơn giản). */
function Couple({ x, y, s = 1, ink, dress, accent, veil = "#ffffff" }: { x: number; y: number; s?: number; ink: string; dress: string; accent: string; veil?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* chú rể */}
      <circle cx="-26" cy="-150" r="15" fill={ink} />
      <path d="M-50 -128q24-10 48 0l6 70-6 58h-14l-4-56-4 56h-14l-6-58z" fill={ink} />
      <path d="M-26 -128l-6 16 6 22 6-22z" fill="#ffffff" />
      <path d="M-29 -126h6l-3 6z" fill={accent} />
      {/* cô dâu */}
      <path d="M22 -164c-14 6-18 40-26 92l-4 48 20-6c4-40 10-90 10-134z" fill={veil} opacity=".75" />
      <circle cx="28" cy="-152" r="14" fill={ink} />
      <path d="M18 -136q10-6 20 0l4 30q22 50 38 106H-12q14-56 34-106z" fill={dress} />
      <path d="M14 -130q14-4 28 0" stroke={accent} strokeWidth="2" fill="none" opacity=".5" />
      {/* bó hoa */}
      <g transform="translate(10 -92)">
        <path d="M0 0l-4 20M2 0l4 20" stroke="#5c7a4a" strokeWidth="2" />
        {[[-7, -3], [0, -8], [7, -3], [-3, 4], [5, 4]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="6" fill={i % 2 ? accent : "#f6d7df"} />)}
      </g>
    </g>
  );
}

function Rose({ x, y, r, c, leaf = "#6f8f5c", rot = 0 }: { x: number; y: number; r: number; c: string; leaf?: string; rot?: number }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(rot)})`}>
      <ellipse cx={-r * 1.3} cy={r * 0.4} rx={r * 0.9} ry={r * 0.38} transform={`rotate(-25 ${-r * 1.3} ${r * 0.4})`} fill={leaf} />
      <ellipse cx={r * 1.25} cy={r * 0.5} rx={r * 0.9} ry={r * 0.38} transform={`rotate(25 ${r * 1.25} ${r * 0.5})`} fill={leaf} />
      <circle r={r} fill={c} />
      <path d={`M${-r * 0.55} 0a${r * 0.55} ${r * 0.55} 0 1 1 ${r * 0.55} ${r * 0.55}M${-r * 0.25} ${-r * 0.1}a${r * 0.28} ${r * 0.28} 0 1 1 ${r * 0.25} ${r * 0.3}`} fill="none" stroke="rgba(0,0,0,.18)" strokeWidth={Math.max(1, r * 0.1)} />
    </g>
  );
}

function Dove({ x, y, s = 1, flip = false, c = "#ffffff" }: { x: number; y: number; s?: number; flip?: boolean; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0c10-6 22-6 30 2l10-4-6 8c-4 12-20 18-36 14L-18 26l8-16C-10 8-6 3 0 0z" fill={c} />
      <path d="M6 2C10-20 30-30 44-28 34-18 26-8 20 4z" fill={c} opacity=".9" />
      <circle cx="33" cy="3" r="1.4" fill="#333" />
      <path d="M40 2l7 2-7 2z" fill="#e8a44a" />
    </g>
  );
}

/* ================= Tranh minh họa (khi chưa có ảnh) ================= */

export function Scene({ kind = "plain", t, initials }: { kind?: SceneKind; t: Template; initials?: string }) {
  const id = `sc-${t.id}`;
  const sky = (
    <defs>
      <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={kind === "night" ? "#0d1530" : t.paper} />
        <stop offset="1" stopColor={kind === "night" ? "#26345c" : t.line} />
      </linearGradient>
    </defs>
  );
  return (
    <svg className="scene" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {sky}
      <rect width="300" height="400" fill={`url(#${id}-s)`} />
      {kind === "bloom" && (
        <g>
          <circle cx="210" cy="250" r="70" fill={t.gold} opacity=".18" />
          <path d="M-10 40C60 60 120 50 190 120S260 200 310 190" fill="none" stroke={t.ink} strokeWidth="3" opacity=".35" />
          <path d="M80 56c20 20 30 40 26 70M170 104c-10 26-6 50 10 66" fill="none" stroke={t.ink} strokeWidth="2" opacity=".3" />
          {Array.from({ length: 16 }, (_, i) => {
            const x = 10 + rnd(i, 1) * 290, y = 30 + rnd(i, 2) * 170 + x * 0.25, r = 7 + rnd(i, 3) * 8;
            return (
              <g key={i} transform={`translate(${x} ${y})`} opacity={0.65 + rnd(i, 4) * 0.35}>
                {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} rx={r * 0.55} ry={r} cy={-r * 0.75} transform={`rotate(${a + i * 11})`} fill={t.accent} opacity=".75" />)}
                <circle r={r * 0.3} fill={t.gold} />
              </g>
            );
          })}
          <path d="M0 330q75-30 150 0t150 0V400H0z" fill={t.accent} opacity=".12" />
        </g>
      )}
      {kind === "garden" && (
        <g>
          <circle cx="220" cy="110" r="34" fill={t.gold} opacity=".35" />
          <path d="M0 270q80-70 170-20t130-10V400H0z" fill={t.gold} opacity=".45" />
          <path d="M0 310q90-50 180 0t120 0V400H0z" fill={t.accent} opacity=".55" />
          {Array.from({ length: 14 }, (_, i) => {
            const x = 10 + rnd(i, 1) * 280, y = 320 + rnd(i, 2) * 60;
            return <g key={i}><path d={`M${x} ${y}v-16`} stroke={t.ink} strokeWidth="1.2" opacity=".4" /><circle cx={x} cy={y - 18} r={3 + rnd(i, 3) * 3} fill={i % 2 ? "#fff" : t.paper} /></g>;
          })}
        </g>
      )}
      {kind === "sea" && (
        <g>
          <circle cx="150" cy="190" r="48" fill={t.gold} opacity=".85" />
          <rect y="210" width="300" height="190" fill={t.accent} opacity=".85" />
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M0 ${228 + k * 26}q25-10 50 0t50 0 50 0 50 0 50 0 50 0`} fill="none" stroke="#fff" strokeWidth="2" opacity={0.6 - k * 0.1} />
          ))}
          <path d="M0 360q150-40 300 0V400H0z" fill="#f4e3c3" />
          <path d="M60 120q8-6 16 0M84 104q6-5 12 0" fill="none" stroke={t.ink} strokeWidth="1.5" opacity=".5" />
        </g>
      )}
      {kind === "night" && (
        <g>
          <circle cx="210" cy="90" r="30" fill={t.gold} opacity=".9" />
          <circle cx="222" cy="82" r="26" fill="#14204a" />
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 300} cy={rnd(i, 2) * 300} r={0.6 + rnd(i, 3) * 1.6} fill="#fff" opacity={0.4 + rnd(i, 4) * 0.6} />)}
          <path d="M0 330q70-40 150-10t150-20V400H0z" fill="#0a0f22" />
        </g>
      )}
      {kind === "lotus" && (
        <g>
          <rect y="250" width="300" height="150" fill={t.gold} opacity=".22" />
          {[[60, 300, 1], [200, 320, 1.3], [130, 360, 0.9]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <ellipse cx="20" cy="18" rx="46" ry="10" fill="#3f7d4f" opacity=".55" />
              <path d="M0 0c-14-10-18-28-10-40 8 10 12 26 10 40z" fill={t.accent} opacity=".7" />
              <path d="M0 0c14-10 18-28 10-40-8 10-12 26-10 40z" fill={t.accent} opacity=".7" />
              <path d="M0 2c-6-16-4-34 0-46 4 12 6 30 0 46z" fill={t.accent} />
            </g>
          ))}
          <circle cx="230" cy="90" r="40" fill={t.gold} opacity=".3" />
        </g>
      )}
      {kind === "party" && (
        <g>
          <path d="M0 40q75 40 150 0t150 0" fill="none" stroke={t.ink} strokeWidth="1.2" opacity=".4" />
          {Array.from({ length: 9 }, (_, i) => {
            const x = 16 + i * 34, y = r2(40 + Math.sin((i / 8) * Math.PI * 2) * 10 + (i % 2 ? 12 : 8));
            return <path key={i} d={`M${x - 10} ${y - 8}h20l-10 18z`} fill={CONFETTI[i % CONFETTI.length]} />;
          })}
          {[[80, 200, "#ff5a7a"], [150, 170, "#ffc93c"], [220, 210, "#4cc9f0"]].map(([x, y, c], i) => (
            <g key={i}>
              <path d={`M${x} ${+y + 38}q-8 40 6 90`} fill="none" stroke={t.ink} strokeWidth="1" opacity=".4" />
              <ellipse cx={x} cy={y} rx="28" ry="36" fill={c as string} />
              <ellipse cx={+x - 9} cy={+y - 12} rx="6" ry="10" fill="#fff" opacity=".45" />
            </g>
          ))}
        </g>
      )}
      {kind === "spring" && (
        <g>
          <rect width="300" height="400" fill={t.accent} opacity=".9" />
          <circle cx="150" cy="215" r="92" fill={t.gold} opacity=".18" />
          {/* đèn lồng */}
          {[[62, 0, 1], [238, 0, 0.8]].map(([x, , s], i) => (
            <g key={i} transform={`translate(${x} 0) scale(${s})`}>
              <path d="M0 0v48" stroke={t.gold} strokeWidth="1.5" />
              <rect x="-10" y="46" width="20" height="6" rx="2" fill={t.gold} />
              <ellipse cy="78" rx="26" ry="28" fill="#e8322a" />
              <path d="M-13 54q-8 24 0 48M13 54q8 24 0 48M0 50v56" fill="none" stroke={t.gold} strokeWidth="1.2" opacity=".8" />
              <rect x="-10" y="104" width="20" height="6" rx="2" fill={t.gold} />
              <path d="M-4 110v22M0 110v26M4 110v22" stroke={t.gold} strokeWidth="1.2" />
            </g>
          ))}
          {/* cành mai */}
          <path d="M310 120C250 140 210 170 170 230S110 320 60 350M215 168c-10-24-6-44 8-60M168 232c22 4 42 18 54 38M118 300c-14-10-34-12-52-4" fill="none" stroke="#5a2a14" strokeWidth="4" strokeLinecap="round" />
          {Array.from({ length: 15 }, (_, i) => {
            const k = i / 14;
            const x = 300 - 230 * k + (rnd(i, 1) - 0.5) * 50, y = 125 + 220 * k + (rnd(i, 2) - 0.5) * 40, r = 6 + rnd(i, 3) * 5;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} rx={r * 0.55} ry={r} cy={-r * 0.75} transform={`rotate(${a + i * 13})`} fill="#ffd23f" />)}
                <circle r={r * 0.32} fill="#e0711c" />
              </g>
            );
          })}
          <text x="150" y="232" textAnchor="middle" fontSize="34" fontStyle="italic" fontFamily="'Playfair Display', serif" fill={t.gold} opacity=".95">Xuân</text>
        </g>
      )}
      {kind === "couple" && (
        <g>
          <circle cx="150" cy="190" r="110" fill={t.gold} opacity=".22" />
          <circle cx="150" cy="190" r="80" fill={t.gold} opacity=".18" />
          {Array.from({ length: 10 }, (_, i) => <Rose key={i} x={20 + rnd(i, 1) * 260} y={20 + rnd(i, 2) * 90} r={5 + rnd(i, 3) * 6} c={t.accent} rot={rnd(i, 4) * 90} />)}
          <path d="M0 370q150-30 300 0V400H0z" fill={t.accent} opacity=".25" />
          <Couple x={150} y={372} s={1.05} ink={t.ink} dress="#ffffff" accent={t.accent} />
        </g>
      )}
      {kind === "arch" && (
        <g>
          <path d="M0 330h300V400H0z" fill={t.gold} opacity=".25" />
          <path d="M60 340V170a90 90 0 0 1 180 0v170" fill="none" stroke={t.gold} strokeWidth="8" opacity=".55" />
          <path d="M60 340V170a90 90 0 0 1 180 0v170" fill="none" stroke="#fff" strokeWidth="2" opacity=".6" />
          {Array.from({ length: 18 }, (_, i) => {
            // Hoa phủ phần vòm (từ góc trái lên đỉnh rồi xuống góc phải), dày hơn ở hai bên.
            const k = i / 17, ang = Math.PI * (1 + k);
            const x = r2(150 + Math.cos(ang) * 90 + (rnd(i, 1) - 0.5) * 10);
            const y = r2(170 + Math.sin(ang) * 90 + (rnd(i, 2) - 0.5) * 10);
            return <Rose key={i} x={x} y={y} r={7 + rnd(i, 3) * 6} c={i % 3 ? t.accent : "#ffffff"} leaf={t.ink} rot={rnd(i, 4) * 120} />;
          })}
          {[0, 1, 2, 3, 4].map((i) => <Rose key={"l" + i} x={60 + (rnd(i, 5) - 0.5) * 8} y={190 + i * 30} r={6 + rnd(i, 6) * 4} c={i % 2 ? "#fff" : t.accent} leaf={t.ink} rot={i * 40} />)}
          {[0, 1, 2, 3, 4].map((i) => <Rose key={"r" + i} x={240 + (rnd(i, 7) - 0.5) * 8} y={200 + i * 28} r={6 + rnd(i, 8) * 4} c={i % 2 ? t.accent : "#fff"} leaf={t.ink} rot={i * 50} />)}
          {[[70, 345], [230, 345], [92, 352], [208, 352]].map(([x, y], i) => <Rose key={"b" + i} x={x} y={y} r={11} c={i % 2 ? "#fff" : t.accent} leaf={t.ink} />)}
        </g>
      )}
      {kind === "hy" && (
        <g>
          <rect width="300" height="400" fill={t.accent} />
          <g fill="none" stroke={t.gold} strokeWidth="1.2" opacity=".35">
            {Array.from({ length: 8 }, (_, i) => <circle key={i} cx="150" cy="200" r={40 + i * 26} />)}
          </g>
          {[[40, 70, 1], [250, 330, -1], [255, 80, -1], [45, 330, 1]].map(([x, y, f], i) => (
            <path key={i} transform={`translate(${x} ${y}) scale(${f} 1)`} d="M-30 0a12 12 0 0 1 18-10 14 14 0 0 1 26 2 10 10 0 0 1 14 14H-30a8 8 0 0 1 0-6zM-20 14h36" fill="none" stroke={t.gold} strokeWidth="2.2" opacity=".8" />
          ))}
          <circle cx="150" cy="200" r="78" fill={t.gold} opacity=".95" />
          <circle cx="150" cy="200" r="70" fill="none" stroke={t.accent} strokeWidth="2" />
          <text x="150" y="232" textAnchor="middle" fontSize="92" fontFamily="'Playfair Display', serif" fill={t.accent}>囍</text>
        </g>
      )}
      {kind === "doves" && (
        <g>
          <circle cx="150" cy="170" r="100" fill="#fff" opacity=".35" />
          <path d="M98 196q52 40 104 0" fill="none" stroke={t.accent} strokeWidth="2" />
          <path d="M150 214v40m-10-8l10 10 10-10" fill="none" stroke={t.accent} strokeWidth="2" opacity=".7" />
          <Dove x={70} y={160} s={1.6} />
          <Dove x={230} y={160} s={1.6} flip />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} transform={`translate(${30 + rnd(i, 1) * 240} ${40 + rnd(i, 2) * 300}) scale(${0.5 + rnd(i, 3) * 0.6})`} d="M0 6s-6-4-7-7c-1-3 1-6 4-6 2 0 3 1 3 3 0-2 1-3 3-3 3 0 5 3 4 6-1 3-7 7-7 7z" fill={t.accent} opacity=".55" />
          ))}
          <path d="M0 340q75-26 150 0t150 0V400H0z" fill={t.gold} opacity=".3" />
        </g>
      )}
      {kind === "rings" && (
        <g>
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 300} cy={rnd(i, 2) * 400} r={0.8 + rnd(i, 3) * 1.8} fill={t.gold} opacity={0.3 + rnd(i, 4) * 0.6} />)}
          <circle cx="125" cy="215" r="58" fill="none" stroke={t.gold} strokeWidth="11" />
          <circle cx="125" cy="215" r="58" fill="none" stroke="#fff" strokeWidth="2" opacity=".5" strokeDasharray="40 320" />
          <circle cx="178" cy="215" r="58" fill="none" stroke={t.gold} strokeWidth="11" opacity=".92" />
          <circle cx="178" cy="215" r="58" fill="none" stroke="#fff" strokeWidth="2" opacity=".5" strokeDasharray="30 330" strokeDashoffset="-120" />
          <path d="M165 150l13-16 13 16-13 14z" fill="#ffffff" stroke={t.gold} strokeWidth="2" />
          <path d="M165 150h26M178 134v30" stroke={t.gold} strokeWidth="1" opacity=".6" />
          {[[70, 110], [235, 300], [250, 120]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y})`} d="M0-12L3-3 12 0 3 3 0 12-3 3-12 0-3-3z" fill={t.gold} />)}
        </g>
      )}
      {kind === "sunset" && (
        <g>
          <circle cx="150" cy="250" r="96" fill={t.gold} opacity=".85" />
          {[0, 1, 2].map((k) => <rect key={k} x="40" y={222 + k * 16} width="220" height="4" fill={t.paper} opacity=".55" />)}
          <path d="M0 270q80-46 160-10t140-20V400H0z" fill={t.accent} opacity=".75" />
          <path d="M0 310q90-40 180 0t120-10V400H0z" fill={t.ink} opacity=".55" />
          {Array.from({ length: 7 }, (_, i) => {
            const x = 20 + i * 12 + rnd(i, 1) * 6;
            return <g key={i}><path d={`M${x} 400Q${x - 4} 330 ${x + 8 - rnd(i, 2) * 20} ${270 + rnd(i, 3) * 30}`} stroke={t.ink} strokeWidth="1.5" fill="none" opacity=".7" /><ellipse cx={x + 8 - rnd(i, 2) * 20} cy={262 + rnd(i, 3) * 30} rx="5" ry="16" fill={t.paper} opacity=".8" transform={`rotate(${-15 + rnd(i, 4) * 30} ${x + 8 - rnd(i, 2) * 20} ${262 + rnd(i, 3) * 30})`} /></g>;
          })}
          <path d="M210 120q8-6 16 0M232 104q6-5 12 0" fill="none" stroke={t.ink} strokeWidth="1.5" opacity=".5" />
        </g>
      )}
      {kind === "film" && (
        <g>
          <rect width="300" height="400" fill="#1a1a1a" />
          {Array.from({ length: 12 }, (_, i) => <g key={i}><rect x="10" y={10 + i * 33} width="14" height="18" rx="3" fill="#f2efe9" opacity=".85" /><rect x="276" y={10 + i * 33} width="14" height="18" rx="3" fill="#f2efe9" opacity=".85" /></g>)}
          <rect x="36" y="30" width="228" height="340" fill="#d9d5ce" />
          <rect x="36" y="30" width="228" height="340" fill="url(#film-g)" />
          <defs><radialGradient id="film-g"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" /></radialGradient></defs>
          <Couple x={150} y={365} s={1.08} ink="#2b2b2b" dress="#f7f5f2" accent="#777" veil="#ffffff" />
          <text x="252" y="360" textAnchor="end" fontSize="10" fontFamily="monospace" fill="#f39a2e" opacity=".9">{"'27 01 10"}</text>
        </g>
      )}
      {kind === "cake" && (
        <g>
          <path d="M0 40q50 26 100 0t100 0 100 0" fill="none" stroke={t.ink} strokeWidth="1.2" opacity=".4" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${8 + i * 34} ${46 + (i % 2) * 6}h22l-11 18z`} fill={CONFETTI[i % CONFETTI.length]} opacity=".9" />)}
          {Array.from({ length: 18 }, (_, i) => <circle key={"c" + i} cx={rnd(i, 1) * 300} cy={90 + rnd(i, 2) * 260} r={2 + rnd(i, 3) * 3} fill={CONFETTI[i % CONFETTI.length]} opacity=".7" />)}
          <ellipse cx="150" cy="352" rx="112" ry="14" fill={t.ink} opacity=".12" />
          <rect x="54" y="270" width="192" height="80" rx="10" fill={t.accent} />
          <rect x="80" y="210" width="140" height="64" rx="10" fill={t.gold} />
          <rect x="106" y="160" width="88" height="54" rx="10" fill="#fff" />
          {[[54, 270, 192], [80, 210, 140], [106, 160, 88]].map(([x, y, w], k) => (
            <path key={k} d={`M${x} ${y + 12}q0-12 12-12h${w - 24}q12 0 12 12` + Array.from({ length: 6 }, (_, j) => `q-${w / 12} 14-${w / 6} 0`).join("")} fill="#fff8f0" opacity={k === 2 ? 0.6 : 0.95} />
          ))}
          {[120, 150, 180].map((x, i) => (
            <g key={i}>
              <rect x={x - 4} y="122" width="8" height="38" rx="3" fill={CONFETTI[i + 1]} />
              <path d={`M${x} 104c6 8 6 14 0 18-6-4-6-10 0-18z`} fill="#ffb84d" />
              <path d={`M${x} 110c3 4 3 7 0 10-3-3-3-6 0-10z`} fill="#fff3c4" />
            </g>
          ))}
        </g>
      )}
      {kind === "baby" && (
        <g>
          <path d="M150 0v40M70 40h160" stroke={t.ink} strokeWidth="1.5" opacity=".35" />
          {[[70, 70, "star"], [123, 84, "moon"], [177, 84, "cloud"], [230, 70, "star"]].map(([x, y, k], i) => (
            <g key={i}>
              <path d={`M${x} 40V${+y - 14}`} stroke={t.ink} strokeWidth="1" opacity=".35" />
              {k === "star" && <path transform={`translate(${x} ${y})`} d="M0-14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill={t.gold} />}
              {k === "moon" && <path transform={`translate(${x} ${y})`} d="M4-14a14 14 0 1 0 10 22A11 11 0 1 1 4-14z" fill={t.gold} />}
              {k === "cloud" && <path transform={`translate(${x} ${y})`} d="M-16 6a8 8 0 0 1 2-14 10 10 0 0 1 18-2 8 8 0 0 1 12 8 7 7 0 0 1-2 8z" fill="#fff" stroke={t.line} />}
            </g>
          ))}
          <path d="M0 330q150-26 300 0V400H0z" fill={t.accent} opacity=".2" />
          {/* gấu bông */}
          <g transform="translate(150 260)">
            <circle cx="-40" cy="-78" r="16" fill="#c9905e" /><circle cx="40" cy="-78" r="16" fill="#c9905e" />
            <circle cx="-40" cy="-78" r="8" fill="#e8bf94" /><circle cx="40" cy="-78" r="8" fill="#e8bf94" />
            <ellipse cx="0" cy="30" rx="58" ry="56" fill="#c9905e" />
            <ellipse cx="0" cy="40" rx="34" ry="34" fill="#e8bf94" />
            <circle cx="0" cy="-50" r="48" fill="#c9905e" />
            <ellipse cx="0" cy="-36" rx="20" ry="15" fill="#e8bf94" />
            <circle cx="-16" cy="-58" r="4.5" fill="#3a2a22" /><circle cx="16" cy="-58" r="4.5" fill="#3a2a22" />
            <ellipse cx="0" cy="-42" rx="6" ry="4.5" fill="#3a2a22" />
            <path d="M-6-32q6 6 12 0" fill="none" stroke="#3a2a22" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="-52" cy="70" rx="20" ry="14" fill="#c9905e" /><ellipse cx="52" cy="70" rx="20" ry="14" fill="#c9905e" />
            <path d="M-14-6l14 10 14-10-4 14 4 14-14-10-14 10 4-14z" fill={t.accent} />
          </g>
          <g transform="translate(236 150)">
            <path d="M0 40q-6 40 8 80" fill="none" stroke={t.ink} strokeWidth="1" opacity=".4" />
            <ellipse rx="26" ry="32" fill={t.accent} />
            <text y="12" textAnchor="middle" fontSize="36" fontWeight="700" fontFamily="'Baloo 2', sans-serif" fill="#fff">1</text>
          </g>
        </g>
      )}
      {kind === "shop" && (
        <g>
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={rnd(i, 1) * 300} y={rnd(i, 2) * 140} width="6" height="3" transform={`rotate(${rnd(i, 3) * 180} ${rnd(i, 1) * 300} ${rnd(i, 2) * 140})`} fill={i % 2 ? t.gold : t.accent} opacity=".8" />)}
          <rect x="40" y="150" width="220" height="200" fill="#fffaf2" stroke={t.ink} strokeWidth="2" />
          <rect x="70" y="118" width="160" height="30" rx="4" fill={t.ink} />
          <text x="150" y="139" textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="3" fontFamily="'Be Vietnam Pro', sans-serif" fill={t.gold}>OPEN</text>
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${40 + i * 27.5} 150h27.5v26a13.75 13.75 0 0 1-27.5 0z`} fill={i % 2 ? "#fff" : t.accent} stroke={t.ink} strokeWidth="1" />)}
          <rect x="62" y="200" width="70" height="70" fill={t.line} stroke={t.ink} strokeWidth="1.5" />
          <rect x="168" y="200" width="70" height="150" fill={t.gold} opacity=".5" stroke={t.ink} strokeWidth="1.5" />
          <circle cx="226" cy="280" r="3" fill={t.ink} />
          {[[78, 262], [100, 258], [118, 264]].map(([x, y], i) => <g key={i}><rect x={x - 6} y={y - 4} width="12" height="12" fill="#b0643c" /><circle cx={x} cy={y - 10} r="9" fill="#5f8a5c" /></g>)}
          <path d="M20 290h260" stroke={t.accent} strokeWidth="7" />
          <g transform="translate(150 290)">
            <path d="M0 0c-20-18-40-14-36 0 4 14 20 10 36 0zM0 0c20-18 40-14 36 0-4 14-20 10-36 0z" fill={t.accent} />
            <path d="M0 0l-14 34M0 0l14 34" stroke={t.accent} strokeWidth="6" strokeLinecap="round" />
            <circle r="7" fill={t.gold} />
          </g>
          <path d="M0 350h300V400H0z" fill={t.ink} opacity=".15" />
        </g>
      )}
      {kind === "home" && (
        <g>
          <circle cx="232" cy="88" r="30" fill={t.gold} opacity=".55" />
          <path d="M0 330q150-30 300 0V400H0z" fill="#8fae7e" opacity=".6" />
          <path d="M70 330V200l80-66 80 66v130z" fill="#fffaf2" stroke={t.ink} strokeWidth="2" />
          <path d="M54 210l96-82 96 82" fill="none" stroke={t.accent} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
          <rect x="190" y="130" width="18" height="40" fill={t.accent} />
          <rect x="132" y="262" width="36" height="68" rx="3" fill={t.accent} />
          <circle cx="160" cy="298" r="2.5" fill={t.gold} />
          {[[88, 220], [182, 220]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width="34" height="30" fill={t.gold} opacity=".7" stroke={t.ink} strokeWidth="1.5" /><path d={`M${x + 17} ${y}v30M${x} ${y + 15}h34`} stroke={t.ink} strokeWidth="1" /></g>)}
          {[[48, 312], [252, 312]].map(([x, y], i) => <g key={i}><path d={`M${x - 12} ${y}h24l-4 20h-16z`} fill="#b0643c" />{[-8, 0, 8].map((d) => <ellipse key={d} cx={x + d} cy={y - 14 - Math.abs(d)} rx="5" ry="14" transform={`rotate(${d * 3} ${x + d} ${y - 14})`} fill="#5f8a5c" />)}</g>)}
          <g transform="translate(150 175)"><circle r="12" fill="none" stroke={t.gold} strokeWidth="4" /><path d="M10 6l22 14M24 15l-4 6M29 18l-3 5" stroke={t.gold} strokeWidth="4" strokeLinecap="round" /></g>
        </g>
      )}
      {kind === "gala" && (
        <g>
          <rect width="300" height="400" fill="#120f18" />
          {Array.from({ length: 36 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 300} cy={rnd(i, 2) * 260} r={0.6 + rnd(i, 3) * 1.4} fill="#fff" opacity={0.3 + rnd(i, 4) * 0.6} />)}
          {[[70, 90, 38], [230, 70, 30], [190, 160, 22]].map(([x, y, r], k) => (
            <g key={k} transform={`translate(${x} ${y})`}>
              {Array.from({ length: 12 }, (_, j) => <path key={j} d={`M0 0L0 ${-r}`} transform={`rotate(${j * 30})`} stroke={k % 2 ? t.gold : t.accent} strokeWidth="2" strokeLinecap="round" strokeDasharray="2 5" />)}
              <circle r="3" fill="#fff" />
            </g>
          ))}
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${150 + d * 26} 250) rotate(${d * 14})`}>
              <path d="M-18-70h36l-4 52a14 14 0 0 1-28 0z" fill={t.gold} opacity=".9" />
              <path d="M-18-70h36l-2 18h-32z" fill="#fff" opacity=".35" />
              <path d="M0-4v62M-20 58h40" stroke={t.gold} strokeWidth="3" strokeLinecap="round" />
              {[0, 1, 2].map((b) => <circle key={b} cx={-6 + b * 6} cy={-30 - b * 10} r="2" fill="#fff" opacity=".8" />)}
            </g>
          ))}
          <path d="M138 172l12-14 12 14" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".7" />
        </g>
      )}
      {kind === "plain" && (
        <text x="150" y="250" textAnchor="middle" fontSize="150" fontFamily="'Playfair Display', serif" fontStyle="italic" fill={t.accent} opacity=".9">{initials || "&"}</text>
      )}
    </svg>
  );
}
