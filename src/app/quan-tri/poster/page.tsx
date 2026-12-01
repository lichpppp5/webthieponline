"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { TEMPLATES, TPLMAP, CATMAP, type Template } from "@/lib/catalog";
import { Scene as SceneSvg } from "@/components/invitation/Decor";
import { AdminTitle } from "@/components/admin/AdminShell";
import { SITE } from "@/lib/site";

const SIZES = { square: [1080, 1080, "Bài đăng vuông 1080×1080"], story: [1080, 1920, "Story / Reels 1080×1920"], cover: [1200, 630, "Ảnh bìa, chia sẻ link 1200×630"] } as const;
type SizeKey = keyof typeof SIZES;
const BGS = {
  rose: { name: "Hồng thương hiệu", bg: ["#fff1f4", "#ffd9e3"], ink: "#2a2230", accent: "#d93d66" },
  cream: { name: "Kem sang", bg: ["#fbf6ec", "#efe2c8"], ink: "#3d2f1e", accent: "#a88446" },
  night: { name: "Đêm vàng", bg: ["#1a1420", "#07060a"], ink: "#f6efe2", accent: "#e2bf72" },
} as const;
type BgKey = keyof typeof BGS;
const fam = (f: string) => f.replace(/'/g, "");

function loadSvg(svg: SVGSVGElement) {
  const c = svg.cloneNode(true) as SVGSVGElement;
  c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.setAttribute("width", "600"); c.setAttribute("height", "800");
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: "image/svg+xml" }));
  return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/** Điện thoại hiển thị bìa thiệp (vẽ lại từ màu, chữ và tranh minh họa của mẫu). */
function phone(ctx: CanvasRenderingContext2D, t: Template, art: HTMLImageElement | undefined, cx: number, cy: number, h: number, rot: number) {
  const w = h * 0.49, x = -w / 2, y = -h / 2, b = w * 0.045;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate((rot * Math.PI) / 180);
  ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = h * 0.08; ctx.shadowOffsetY = h * 0.03;
  rr(ctx, x, y, w, h, w * 0.16); ctx.fillStyle = "#16131a"; ctx.fill();
  ctx.shadowColor = "transparent";
  rr(ctx, x + b, y + b, w - b * 2, h - b * 2, w * 0.13); ctx.save(); ctx.clip();
  ctx.fillStyle = t.paper; ctx.fillRect(x, y, w, h);
  const sh = h * 0.5;
  if (art) { const s = Math.max((w - b * 2) / art.width, sh / art.height); const dw = art.width * s, dh = art.height * s; ctx.drawImage(art, -dw / 2, y + b, dw, dh); }
  const g = ctx.createLinearGradient(0, y + sh * 0.75, 0, y + sh + b); g.addColorStop(0, /^#[0-9a-f]{6}$/i.test(t.paper) ? `${t.paper}00` : "rgba(255,255,255,0)"); g.addColorStop(1, t.paper);
  ctx.fillStyle = g; ctx.fillRect(x, y + sh * 0.75, w, sh * 0.3);
  const cat = CATMAP[t.cat];
  ctx.fillStyle = t.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = `600 ${Math.round(h * 0.018)}px "Be Vietnam Pro", sans-serif`; ctx.globalAlpha = 0.75;
  ctx.fillText(cat.eyebrow.toUpperCase().slice(0, 34), 0, y + sh + h * 0.06); ctx.globalAlpha = 1;
  const names = cat.two ? ["Minh Khôi", "&", "Thu An"] : [{ sinhnhat: "Bảo Ngọc", thoinoi: "Bé Su Su", khaitruong: "Mộc Lan", tangia: "Nhà Mới", sukien: "Gala 2027", cuoi: "" }[t.cat]];
  ctx.fillStyle = t.accent;
  names.forEach((n, k) => { ctx.font = `${n === "&" ? h * 0.035 : h * 0.06}px "${fam(t.script)}", cursive`; ctx.fillText(n, 0, y + sh + h * (0.12 + k * 0.07)); });
  ctx.fillStyle = t.ink; ctx.font = `500 ${Math.round(h * 0.024)}px "${fam(t.disp)}", serif`;
  ctx.fillText("10 . 01 . 2027", 0, y + h * 0.9);
  ctx.restore();
  rr(ctx, -w * 0.14, y + b * 1.6, w * 0.28, h * 0.022, h * 0.011); ctx.fillStyle = "#16131a"; ctx.fill();
  ctx.restore();
}

function wrapLines(ctx: CanvasRenderingContext2D, s: string, maxW: number) {
  const out: string[] = []; let line = "";
  for (const w of s.split(/\s+/)) { const t = line ? `${line} ${w}` : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}

export default function Page() {
  const [size, setSize] = useState<SizeKey>("square");
  const [bg, setBg] = useState<BgKey>("rose");
  const [picks, setPicks] = useState<string[]>(["hy-su", "ky-niem", "sam-panh"]);
  const [title, setTitle] = useState("Thiệp cưới online");
  const [sub, setSub] = useState("Đẹp, gửi bằng một đường link, khách xác nhận ngay trên điện thoại");
  const [badge, setBadge] = useState("Miễn phí");
  const [cta, setCta] = useState(SITE.url.replace(/^https?:\/\//, ""));
  const [arts, setArts] = useState<Record<string, HTMLImageElement>>({});
  const hidden = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chosen = useMemo(() => picks.map((id) => TPLMAP[id]).filter(Boolean), [picks]);

  useEffect(() => {
    const t = setTimeout(async () => {
      const nodes = Array.from(hidden.current?.querySelectorAll<SVGSVGElement>("svg[data-id]") || []);
      const next: Record<string, HTMLImageElement> = {};
      for (const n of nodes) { try { next[n.dataset.id!] = await loadSvg(n); } catch {} }
      setArts(next);
    }, 30);
    return () => clearTimeout(t);
  }, [picks]);

  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const [W, H] = SIZES[size]; c.width = W; c.height = H;
    const ctx = c.getContext("2d")!;
    const th = BGS[bg];
    const draw = () => {
      const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) { const r = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1, q = ((Math.sin(i * 78.233) * 12345.678) % 1 + 1) % 1; ctx.globalAlpha = 0.25; ctx.fillStyle = th.accent; ctx.beginPath(); ctx.ellipse(r * W, q * H, 7 + r * 8, 12 + q * 8, r * 3, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      const wide = W / H > 1.4, tall = H / W > 1.4;
      const textW = wide ? W * 0.46 : W * 0.84;
      const tx = wide ? W * 0.06 : W / 2;
      ctx.textAlign = wide ? "left" : "center"; ctx.textBaseline = "alphabetic";
      let y = tall ? H * 0.12 : H * (wide ? 0.24 : 0.12);
      if (badge) {
        ctx.font = `700 ${Math.round(H * (wide ? 0.04 : 0.026))}px "Be Vietnam Pro", sans-serif`;
        const bw = ctx.measureText(badge.toUpperCase()).width + H * 0.04, bh = H * (wide ? 0.07 : 0.045);
        const bx = wide ? tx : tx - bw / 2;
        rr(ctx, bx, y - bh * 0.72, bw, bh, bh / 2); ctx.fillStyle = th.accent; ctx.fill();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(badge.toUpperCase(), bx + bw / 2, y); ctx.textAlign = wide ? "left" : "center";
        y += H * (wide ? 0.13 : 0.09);
      }
      const ts = H * (wide ? 0.11 : tall ? 0.05 : 0.075);
      ctx.font = `600 ${Math.round(ts)}px "Playfair Display", serif`; ctx.fillStyle = th.ink;
      for (const l of wrapLines(ctx, title, textW)) { ctx.fillText(l, tx, y); y += ts * 1.1; }
      const ss = H * (wide ? 0.042 : tall ? 0.022 : 0.03);
      ctx.font = `400 ${Math.round(ss)}px "Be Vietnam Pro", sans-serif`; ctx.globalAlpha = 0.8;
      y += ss * 0.4;
      for (const l of wrapLines(ctx, sub, textW)) { ctx.fillText(l, tx, y); y += ss * 1.4; }
      ctx.globalAlpha = 1;
      // điện thoại
      const n = chosen.length || 1;
      const ph = wide ? H * 0.78 : tall ? H * 0.48 : H * 0.44;
      const areaCx = wide ? W * 0.75 : W / 2, areaCy = wide ? H * 0.55 : tall ? H * 0.62 : H * 0.62;
      const gap = ph * 0.42;
      chosen.forEach((t, k) => {
        const off = k - (n - 1) / 2;
        phone(ctx, t, arts[t.id], areaCx + off * gap, areaCy + Math.abs(off) * ph * 0.06, ph * (off === 0 ? 1 : 0.9), off * 8);
      });
      // nút kêu gọi
      if (cta) {
        const cs = H * (wide ? 0.04 : 0.026);
        ctx.font = `700 ${Math.round(cs)}px "Be Vietnam Pro", sans-serif`;
        const cw = ctx.measureText(cta).width + cs * 2.4, ch = cs * 2.2;
        const cx = wide ? tx : W / 2 - cw / 2, cy = wide ? H * 0.8 : H - ch - H * 0.04;
        rr(ctx, cx, cy, cw, ch, ch / 2); ctx.fillStyle = th.ink; ctx.fill();
        ctx.fillStyle = th.bg[0]; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(cta, cx + cw / 2, cy + ch / 2);
      }
    };
    draw();
    document.fonts?.ready.then(draw);
  }, [size, bg, chosen, arts, title, sub, badge, cta]);

  const download = () => canvas.current?.toBlob((b) => {
    if (!b) return;
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `poster-${size}.png`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
  }, "image/png");

  const toggle = (id: string) => setPicks((x) => (x.includes(id) ? x.filter((y) => y !== id) : x.length >= 3 ? [...x.slice(1), id] : [...x, id]));

  return (
    <>
      <AdminTitle group="Nội dung" title="Poster" desc="Tạo ảnh quảng cáo cho Facebook, Zalo, TikTok từ các mẫu thiệp của bạn. Chọn tối đa 3 mẫu, sửa chữ, rồi tải ảnh PNG.">
        <button className="btn btn-primary" onClick={download}><Download size={16} /> Tải ảnh PNG</button>
      </AdminTitle>
      <div ref={hidden} aria-hidden="true" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
        {chosen.map((t) => <SceneSvgWithId key={t.id} t={t} />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="card flex flex-col gap-4 p-5">
          <label className="label">Kích thước
            <select className="input" value={size} onChange={(e) => setSize(e.target.value as SizeKey)}>{Object.entries(SIZES).map(([k, v]) => <option key={k} value={k}>{v[2]}</option>)}</select>
          </label>
          <div className="label">Nền
            <div className="seg flex-wrap">{(Object.keys(BGS) as BgKey[]).map((k) => <button key={k} className={bg === k ? "on" : ""} onClick={() => setBg(k)}>{BGS[k].name}</button>)}</div>
          </div>
          <label className="label">Nhãn<input className="input" value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="VD: Giảm 30%" /></label>
          <label className="label">Tiêu đề<input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="label">Mô tả<textarea className="input min-h-[70px]" value={sub} onChange={(e) => setSub(e.target.value)} /></label>
          <label className="label">Nút / địa chỉ web<input className="input" value={cta} onChange={(e) => setCta(e.target.value)} /></label>
          <fieldset>
            <legend className="mb-1.5 text-[13px] font-semibold muted">Mẫu thiệp hiển thị ({picks.length}/3)</legend>
            <div className="grid max-h-64 grid-cols-2 gap-x-3 gap-y-1 overflow-y-auto rounded-xl border p-2 text-sm" style={{ borderColor: "var(--line)" }}>
              {TEMPLATES.map((t) => (
                <label key={t.id} className="flex min-h-[28px] min-w-0 items-center gap-1.5"><input type="checkbox" checked={picks.includes(t.id)} onChange={() => toggle(t.id)} /><span className="truncate">{t.name}</span></label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="card sticky top-4 grid h-fit place-items-center p-4" style={{ background: "var(--soft)" }}>
          <canvas ref={canvas} className="h-auto w-full rounded-lg shadow-lift" style={{ maxWidth: `calc(78vh * ${SIZES[size][0] / SIZES[size][1]})` }} />
        </div>
      </div>
    </>
  );
}

function SceneSvgWithId({ t }: { t: Template }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector("svg")?.setAttribute("data-id", t.id); }, [t.id]);
  return <div ref={ref}><SceneSvg kind={t.scene || "bloom"} t={t} initials="K&A" /></div>;
}
