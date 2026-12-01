// Vẽ trình chiếu lên <canvas>. Dùng chung cho xem trước, ảnh thu nhỏ của cảnh và xuất video,
// nên mọi chuyển động chỉ phụ thuộc vào thời gian t (giây), không phụ thuộc số khung hình.
import type { Info, Scene, Theme } from "./model";

export type Img = HTMLImageElement | HTMLCanvasElement | ImageBitmap;
export interface RenderInput { theme: Theme; scenes: Scene[]; photos: (Img | null)[]; info: Info }

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => { const k = clamp(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const sine = (x: number) => -(Math.cos(Math.PI * clamp(x)) - 1) / 2;
/** Số ngẫu nhiên ổn định theo mã cảnh (để mỗi cảnh có hướng chuyển động riêng, không đổi giữa các khung hình). */
const seedOf = (id: string) => { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0; return Math.abs(h); };

/**
 * Thu nhỏ ảnh trước khi dùng (cạnh dài tối đa `max` px). Ảnh điện thoại 4000px vẽ lại mỗi khung hình rất tốn,
 * ảnh đã thu nhỏ giúp xem trước và xuất video mượt hơn nhiều.
 */
export async function prepareImage(img: HTMLImageElement, max = 1920): Promise<Img> {
  const w = img.naturalWidth, h = img.naturalHeight;
  const s = Math.min(1, max / Math.max(w, h));
  const tw = Math.round(w * s), th = Math.round(h * s);
  try {
    if (typeof createImageBitmap === "function") return await createImageBitmap(img, { resizeWidth: tw, resizeHeight: th, resizeQuality: "high" });
  } catch {}
  const c = document.createElement("canvas"); c.width = tw; c.height = th;
  const x = c.getContext("2d")!; x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, tw, th);
  return c;
}

/* Canvas phụ dùng lại cho hiệu ứng nhòe nhanh (vẽ nhỏ rồi phóng lên thay cho filter blur rất chậm). */
let scratch: HTMLCanvasElement | null = null;
function lowRes(W: number, H: number, k: number) {
  if (typeof document === "undefined") return null;
  if (!scratch) scratch = document.createElement("canvas");
  const w = Math.max(16, Math.round(W / k)), h = Math.max(9, Math.round(H / k));
  if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
  return scratch;
}
function drawSoft(ctx: CanvasRenderingContext2D, W: number, H: number, amount: number, paint: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const k = 1 + amount * 14;
  const sc = k > 1.3 ? lowRes(W, H, k) : null;
  const sx = sc?.getContext("2d");
  if (!sc || !sx) { paint(ctx, W, H); return; }
  sx.save(); sx.scale(sc.width / W, sc.height / H); paint(sx, W, H); sx.restore();
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(sc, 0, 0, W, H); ctx.restore();
}
const out3 = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const hash = (i: number, n: number) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
const CONFETTI = ["#ff5a7a", "#ffc93c", "#4cc9f0", "#7b5cff", "#2ec27e", "#ff8a3d"];

/** Cảnh đang chiếu tại thời điểm t, kèm thời gian đã trôi trong cảnh. */
export function locate(scenes: Scene[], t: number) {
  let acc = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (t < acc + scenes[i].dur || i === scenes.length - 1) return { i, local: Math.max(0, t - acc), start: acc };
    acc += scenes[i].dur;
  }
  return { i: 0, local: 0, start: 0 };
}

export function drawFrame(ctx: CanvasRenderingContext2D, W: number, H: number, input: RenderInput, t: number) {
  const { scenes } = input;
  if (!scenes.length) { background(ctx, W, H, input.theme, t); return; }
  const { i, local } = locate(scenes, t);
  const cur = scenes[i];
  const prev = i > 0 ? scenes[i - 1] : null;
  const TR = prev ? Math.min(cur.transition === "dip" ? 1.3 : 1.1, prev.dur * 0.4, cur.dur * 0.4) : 0;
  if (!prev || cur.transition === "cut" || local >= TR) {
    drawScene(ctx, W, H, input, cur, local, t);
    return;
  }
  const k = ease(local / TR);
  const prevLocal = prev.dur + local;
  ctx.save();
  switch (cur.transition) {
    case "slide":
      ctx.save(); ctx.translate(-k * W, 0); drawScene(ctx, W, H, input, prev, prevLocal, t); ctx.restore();
      ctx.save(); ctx.translate((1 - k) * W, 0); drawScene(ctx, W, H, input, cur, local, t); ctx.restore();
      break;
    case "zoom":
      drawScene(ctx, W, H, input, prev, prevLocal, t);
      ctx.globalAlpha = k;
      ctx.translate(W / 2, H / 2); ctx.scale(1.18 - 0.18 * k, 1.18 - 0.18 * k); ctx.translate(-W / 2, -H / 2);
      drawScene(ctx, W, H, input, cur, local, t);
      break;
    case "wipe":
      drawScene(ctx, W, H, input, prev, prevLocal, t);
      ctx.beginPath(); ctx.rect(0, 0, k * W, H); ctx.clip();
      drawScene(ctx, W, H, input, cur, local, t);
      ctx.restore(); ctx.save();
      ctx.fillStyle = input.theme.accent; ctx.globalAlpha = 0.8 * (1 - Math.abs(k - 0.5) * 2); ctx.fillRect(k * W - 3, 0, 6, H);
      break;
    case "blur": {
      // Nhòe nhanh: vẽ cảnh ở độ phân giải thấp rồi phóng lên (mượt cả trên điện thoại).
      drawSoft(ctx, W, H, Math.sin(k * Math.PI / 2), (c, w, h) => drawScene(c, w, h, input, prev, prevLocal, t));
      ctx.globalAlpha = k;
      drawSoft(ctx, W, H, Math.cos(k * Math.PI / 2), (c, w, h) => drawScene(c, w, h, input, cur, local, t));
      break;
    }
    case "dip": {
      // Lướt qua nền: cảnh cũ mờ vào màu nền của mẫu, rồi cảnh mới hiện ra.
      const s = sine(local / TR);
      if (s < 0.5) drawScene(ctx, W, H, input, prev, prevLocal, t); else drawScene(ctx, W, H, input, cur, local, t);
      ctx.globalAlpha = 1 - Math.abs(s - 0.5) * 2;
      ctx.fillStyle = luminance(input.theme.bg[0]) < 0.35 ? "#000" : input.theme.bg[0];
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case "circle": {
      drawScene(ctx, W, H, input, prev, prevLocal, t);
      ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.hypot(W, H) * 0.5 * k, 0, Math.PI * 2); ctx.clip();
      drawScene(ctx, W, H, input, cur, local, t);
      break;
    }
    default: { // fade: mờ chéo theo đường cong sin cho êm
      drawScene(ctx, W, H, input, prev, prevLocal, t);
      ctx.globalAlpha = sine(local / TR);
      drawScene(ctx, W, H, input, cur, local, t);
    }
  }
  ctx.restore();
}

/* ---------------- Nền & hạt trang trí ---------------- */

function background(ctx: CanvasRenderingContext2D, W: number, H: number, th: Theme, t: number) {
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  particles(ctx, W, H, th, t);
}

function particles(ctx: CanvasRenderingContext2D, W: number, H: number, th: Theme, t: number) {
  ctx.save();
  const u = H / 720;
  switch (th.particles) {
    case "stars":
      for (let i = 0; i < 90; i++) {
        const a = 0.25 + 0.75 * Math.abs(Math.sin(t * (0.6 + hash(i, 3) * 1.6) + hash(i, 4) * 6));
        ctx.globalAlpha = a; ctx.fillStyle = "#fff";
        const r = (0.6 + hash(i, 2) * 1.6) * u;
        ctx.beginPath(); ctx.arc(hash(i, 1) * W, hash(i, 5) * H, r, 0, Math.PI * 2); ctx.fill();
        if (i % 15 === 0) { ctx.globalAlpha = a * 0.8; sparkle(ctx, hash(i, 1) * W, hash(i, 5) * H, 7 * u, "#fff"); }
      }
      break;
    case "petals":
    case "hearts":
    case "confetti": {
      const n = th.particles === "confetti" ? 34 : 18;
      for (let i = 0; i < n; i++) {
        const sp = 0.05 + hash(i, 2) * 0.07;
        const up = th.particles === "hearts";
        let y = ((hash(i, 3) + t * sp) % 1) * (H + 60) - 30;
        if (up) y = H - y;
        const x = hash(i, 1) * W + Math.sin(t * 0.8 + i) * 30 * u;
        const s = (8 + hash(i, 4) * 10) * u;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * (0.5 + hash(i, 5)) + i);
        ctx.globalAlpha = 0.55;
        if (th.particles === "confetti") { ctx.fillStyle = CONFETTI[i % CONFETTI.length]; ctx.fillRect(-s / 2, -s / 4, s, s / 2); }
        else if (up) { ctx.fillStyle = th.accent; heart(ctx, 0, 0, s); }
        else { ctx.fillStyle = i % 3 ? th.accent : "#ffffff"; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.45, s * 0.8, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      break;
    }
    case "bokeh":
      for (let i = 0; i < 16; i++) {
        const x = hash(i, 1) * W + Math.sin(t * 0.2 + i) * 40 * u, y = hash(i, 2) * H + Math.cos(t * 0.15 + i) * 30 * u;
        const r = (30 + hash(i, 3) * 70) * u;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, th.accent); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 0.12 + 0.1 * Math.sin(t + i); ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case "grain": {
      const f = Math.floor(t * 12);
      ctx.fillStyle = th.ink;
      for (let i = 0; i < 260; i++) { ctx.globalAlpha = 0.05 + hash(i + f, 9) * 0.08; ctx.fillRect(hash(i, f) * W, hash(f, i) * H, 1.5 * u, 1.5 * u); }
      break;
    }
  }
  ctx.restore();
}

function vignette(ctx: CanvasRenderingContext2D, W: number, H: number, strength = 0.45) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.75);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.4, y - s, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.3, x, y + s * 0.35);
  ctx.fill();
}
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, c: string) {
  ctx.fillStyle = c; ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
}

/* ---------------- Chữ ---------------- */

function font(size: number, family: string, opts: { italic?: boolean; weight?: number } = {}) {
  return `${opts.italic ? "italic " : ""}${opts.weight || 400} ${Math.round(size)}px "${family}", Georgia, serif`;
}
function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, f: string, color: string, opts: { align?: CanvasTextAlign; spacing?: number; alpha?: number; maxW?: number; shadow?: boolean } = {}) {
  if (!s) return;
  ctx.save();
  ctx.font = f; ctx.fillStyle = color; ctx.textAlign = opts.align || "center"; ctx.textBaseline = "middle";
  ctx.globalAlpha *= opts.alpha ?? 1;
  if (opts.spacing && "letterSpacing" in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = `${opts.spacing}px`;
  if (opts.shadow) { ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; }
  let size = parseFloat(f.match(/(\d+)px/)?.[1] || "20");
  if (opts.maxW) {
    // Thu nhỏ chữ nếu dài hơn khung cho phép.
    while (ctx.measureText(s).width > opts.maxW && size > 10) { size *= 0.92; ctx.font = f.replace(/\d+px/, `${Math.round(size)}px`); }
  }
  ctx.fillText(s, x, y);
  ctx.restore();
}
function wrap(ctx: CanvasRenderingContext2D, s: string, maxW: number) {
  const words = s.split(/\s+/); const lines: string[] = []; let line = "";
  for (const w of words) { const tryL = line ? line + " " + w : w; if (ctx.measureText(tryL).width > maxW && line) { lines.push(line); line = w; } else line = tryL; }
  if (line) lines.push(line);
  return lines;
}

/* ---------------- Ảnh & khung ---------------- */

/** Vẽ ảnh phủ kín khung (giống background-size: cover), có phóng và lia nhẹ. */
function cover(ctx: CanvasRenderingContext2D, img: Img | null, x: number, y: number, w: number, h: number, zoom = 1, px = 0, py = 0, th?: Theme) {
  if (!img) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, th?.accent || "#ddd"); g.addColorStop(1, th?.bg[0] || "#f4f4f4");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    text(ctx, "Ảnh của bạn", x + w / 2, y + h / 2, font(Math.max(12, h * 0.06), "Be Vietnam Pro", { weight: 600 }), "#fff", { alpha: 0.9 });
    return;
  }
  const iw = (img as HTMLImageElement).naturalWidth || img.width, ih = (img as HTMLImageElement).naturalHeight || img.height;
  if (!iw || !ih) return;
  const sc = Math.max(w / iw, h / ih) * zoom;
  const sw = w / sc, sh = h / sc;
  const sx = clamp((iw - sw) / 2 + px * (iw - sw), 0, iw - sw), sy = clamp((ih - sh) / 2 + py * (ih - sh), 0, ih - sh);
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/**
 * Chuyển động ảnh. "Phóng chậm" có 4 hướng (phóng vào / lùi ra / lia trái / lia phải) chọn theo mã cảnh,
 * để chuỗi cảnh không lặp một kiểu; tốc độ đều và nhẹ như phim (Ken Burns).
 */
function motionOf(s: Scene, p: number, framed: boolean) {
  const m = s.motion === "auto" ? (framed ? "still" : "kenburns") : s.motion;
  const q = p * 0.85 + sine(p) * 0.15; // gần như đều, hơi êm ở hai đầu
  if (m === "kenburns") {
    switch (seedOf(s.id) % 4) {
      case 0: return { zoom: 1.03 + 0.11 * q, px: 0, py: -0.04 * q };
      case 1: return { zoom: 1.15 - 0.11 * q, px: 0, py: 0.03 * q };
      case 2: return { zoom: 1.1 + 0.03 * q, px: -0.22 + 0.44 * q, py: 0 };
      default: return { zoom: 1.1 + 0.03 * q, px: 0.22 - 0.44 * q, py: 0 };
    }
  }
  if (m === "pan") return { zoom: 1.16, px: (seedOf(s.id) % 2 ? 1 : -1) * (-0.5 + q), py: 0 };
  return { zoom: 1.02 + 0.03 * q, px: 0, py: 0 };
}

interface Box { cx: number; cy: number; w: number; h: number; rot?: number }

function framed(ctx: CanvasRenderingContext2D, th: Theme, img: Img | null, b: Box, s: Scene, p: number, alpha = 1, frame = th.frame) {
  const mo = motionOf(s, p, true);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(b.cx, b.cy); ctx.rotate(((b.rot || 0) * Math.PI) / 180);
  const { w, h } = b, x = -w / 2, y = -h / 2;
  ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = Math.min(h * 0.05, 22); ctx.shadowOffsetY = h * 0.02;
  if (frame === "polaroid") {
    const pad = w * 0.06, bottom = h * 0.16;
    ctx.fillStyle = "#fffdf8"; ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad + bottom);
    ctx.shadowColor = "transparent";
    cover(ctx, img, x, y, w, h, mo.zoom, mo.px, mo.py, th);
    // băng keo
    ctx.fillStyle = th.accent; ctx.globalAlpha *= 0.35;
    ctx.save(); ctx.translate(0, y - pad); ctx.rotate(-0.06); ctx.fillRect(-w * 0.18, -h * 0.03, w * 0.36, h * 0.06); ctx.restore();
  } else if (frame === "film") {
    const pad = h * 0.07;
    ctx.fillStyle = "#151311"; ctx.fillRect(x - pad * 0.5, y - pad, w + pad, h + pad * 2);
    ctx.shadowColor = "transparent";
    cover(ctx, img, x, y, w, h, mo.zoom, mo.px, mo.py, th);
    ctx.fillStyle = "#e9dfcc";
    const n = Math.floor(w / (pad * 0.9));
    for (let i = 0; i < n; i++) { const hx = x + (i + 0.3) * (w / n); ctx.fillRect(hx, y - pad * 0.7, pad * 0.4, pad * 0.4); ctx.fillRect(hx, y + h + pad * 0.3, pad * 0.4, pad * 0.4); }
  } else if (frame === "arch") {
    // (tên cũ "arch") Khung ảnh bo góc, viền màu nhấn và 4 góc chữ L bên trong ảnh.
    const r = w * 0.06;
    rrect(ctx, x, y, w, h, r);
    ctx.fillStyle = th.bg[1]; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save(); ctx.clip(); cover(ctx, img, x, y, w, h, mo.zoom, mo.px, mo.py, th); ctx.restore();
    ctx.strokeStyle = th.accent; ctx.lineWidth = Math.max(2, w * 0.012); ctx.stroke();
    const m = w * 0.045, L = w * 0.11;
    rrect(ctx, x - m, y - m, w + m * 2, h + m * 2, r + m);
    ctx.globalAlpha *= 0.6; ctx.lineWidth = Math.max(1, w * 0.004); ctx.stroke(); ctx.globalAlpha /= 0.6;
    ctx.lineWidth = Math.max(2, w * 0.01); ctx.lineCap = "round";
    const i = w * 0.05;
    ctx.beginPath();
    for (const [cx, cy, dx, dy] of [[x + i, y + i, 1, 1], [x + w - i, y + i, -1, 1], [x + i, y + h - i, 1, -1], [x + w - i, y + h - i, -1, -1]]) {
      ctx.moveTo(cx, cy + dy * L); ctx.lineTo(cx, cy); ctx.lineTo(cx + dx * L, cy);
    }
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.stroke();
  } else {
    ctx.fillStyle = "#000"; ctx.fillRect(x, y, w, h);
    ctx.shadowColor = "transparent";
    cover(ctx, img, x, y, w, h, mo.zoom, mo.px, mo.py, th);
    if (frame === "gold") {
      ctx.strokeStyle = th.accent; ctx.lineWidth = Math.max(1.5, w * 0.006);
      ctx.strokeRect(x - w * 0.035, y - w * 0.035, w * 1.07, h + w * 0.07);
      ctx.strokeRect(x - w * 0.055, y - w * 0.055, w * 1.11, h + w * 0.11);
    }
  }
  ctx.restore();
}

function ornament(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, th: Theme, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.strokeStyle = th.accent; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx - w, cy); ctx.lineTo(cx - 14, cy); ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + w, cy); ctx.stroke();
  ctx.fillStyle = th.accent; heart(ctx, cx, cy + 3, 9);
  ctx.restore();
}

/* ---------------- Các kiểu cảnh ---------------- */

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, input: RenderInput, s: Scene, local: number, t: number) {
  const { theme: th, photos, info } = input;
  const p = clamp(local / s.dur);
  const a = (delay: number) => out3((local - delay) / 0.9);
  const ph = (k: number) => (s.photos[k] != null ? photos[s.photos[k]] ?? null : null);
  const u = H / 720;
  background(ctx, W, H, th, t);
  const dark = luminance(th.bg[0]) < 0.35;

  switch (s.kind) {
    case "title": {
      const lift = (d: number) => (1 - a(d)) * 24 * u;
      text(ctx, (s.text || info.eyebrow).toUpperCase(), W / 2, H * 0.33 + lift(0.1), font(24 * u, th.disp, { weight: 600 }), th.accent, { spacing: 7 * u, alpha: a(0.1) });
      text(ctx, info.names, W / 2, H * 0.5 + lift(0.35), font(118 * u, th.script), th.ink, { alpha: a(0.35), maxW: W * 0.86 });
      ornament(ctx, W / 2, H * 0.635, 120 * u * a(0.7), th, a(0.7));
      text(ctx, info.date, W / 2, H * 0.71 + lift(0.9), font(40 * u, th.disp), th.ink, { alpha: a(0.9), maxW: W * 0.8 });
      text(ctx, info.place, W / 2, H * 0.78 + lift(1.1), font(26 * u, th.disp, { italic: true }), th.ink, { alpha: a(1.1) * 0.8, maxW: W * 0.8 });
      frameBorder(ctx, W, H, th);
      break;
    }
    case "full": {
      const mo = motionOf(s, p, false);
      cover(ctx, ph(0), 0, 0, W, H, mo.zoom, mo.px, mo.py, th);
      const g = ctx.createLinearGradient(0, H * 0.55, 0, H);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.55)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (th.frame === "film" || th.particles === "grain") { vignette(ctx, W, H, 0.55); particles(ctx, W, H, th, t); }
      text(ctx, s.text || info.names, W * 0.06, H * 0.86, font(64 * u, th.script), "#fff", { align: "left", alpha: a(0.5), shadow: true, maxW: W * 0.7 });
      if (th.frame === "gold") frameBorder(ctx, W, H, { ...th, accent: "#ffffff" });
      break;
    }
    case "single": {
      const h = H * 0.72, w = th.frame === "arch" ? h * 0.75 : h * 0.8;
      const slide = (1 - a(0)) * 60 * u;
      framed(ctx, th, ph(0), { cx: W * 0.34 - slide, cy: H * 0.49, w, h: th.frame === "polaroid" ? h * 0.86 : h, rot: th.frame === "polaroid" ? -3 : 0 }, s, p, a(0));
      text(ctx, s.text || info.names, W * 0.7, H * 0.44, font(76 * u, th.script), th.ink, { alpha: a(0.5), maxW: W * 0.5 });
      ornament(ctx, W * 0.7, H * 0.55, 90 * u * a(0.8), th, a(0.8));
      text(ctx, info.date, W * 0.7, H * 0.63, font(30 * u, th.disp), th.ink, { alpha: a(0.9) * 0.85, maxW: W * 0.5 });
      break;
    }
    case "duo": {
      const h = H * (th.frame === "polaroid" ? 0.6 : 0.7), w = h * 0.78;
      const pol = th.frame === "polaroid";
      framed(ctx, th, ph(0), { cx: W * 0.33, cy: H * 0.48 + (1 - a(0)) * 40 * u, w, h, rot: pol ? -4 : 0 }, s, p, a(0));
      framed(ctx, th, ph(1), { cx: W * 0.67, cy: H * 0.52 + (1 - a(0.35)) * 40 * u, w, h, rot: pol ? 3 : 0 }, s, p, a(0.35));
      if (s.text) text(ctx, s.text, W / 2, H * 0.93, font(40 * u, th.script), th.ink, { alpha: a(0.8), maxW: W * 0.8 });
      break;
    }
    case "trio": {
      const h = H * 0.68, w = W * 0.25;
      for (let k = 0; k < 3; k++) framed(ctx, th, ph(k), { cx: W * (0.22 + k * 0.28), cy: H * 0.47 + (1 - a(k * 0.25)) * 40 * u, w, h, rot: th.frame === "polaroid" ? [-3, 2, -1][k] : 0 }, s, p, a(k * 0.25));
      if (s.text) text(ctx, s.text, W / 2, H * 0.92, font(40 * u, th.script), th.ink, { alpha: a(0.9), maxW: W * 0.8 });
      break;
    }
    case "polaroids": {
      const h = H * 0.5, w = h * 0.85;
      const spots: Box[] = [{ cx: W * 0.3, cy: H * 0.46, w, h, rot: -9 }, { cx: W * 0.52, cy: H * 0.5, w, h, rot: 5 }, { cx: W * 0.72, cy: H * 0.44, w, h, rot: -3 }];
      spots.forEach((b, k) => {
        const e = out3((local - k * s.dur * 0.18) / 0.7);
        framed(ctx, th, ph(k), { ...b, cy: b.cy + (1 - e) * 80 * u, rot: (b.rot || 0) + (1 - e) * 12 }, s, p, e, "polaroid");
      });
      text(ctx, s.text || info.names, W / 2, H * 0.9, font(52 * u, th.script), th.ink, { alpha: a(1.2), maxW: W * 0.8 });
      break;
    }
    case "quote": {
      ctx.save();
      ctx.font = font(52 * u, th.disp, { italic: true });
      const lines = wrap(ctx, s.text || info.quote, W * 0.66);
      ctx.restore();
      text(ctx, "“", W / 2, H * 0.3, font(160 * u, th.disp), th.accent, { alpha: a(0) * 0.6 });
      lines.forEach((l, k) => text(ctx, l, W / 2, H * 0.48 + (k - (lines.length - 1) / 2) * 66 * u, font(52 * u, th.disp, { italic: true }), th.ink, { alpha: a(0.3 + k * 0.2) }));
      ornament(ctx, W / 2, H * 0.48 + (lines.length / 2) * 66 * u + 34 * u, 80 * u * a(0.9), th, a(0.9));
      frameBorder(ctx, W, H, th);
      break;
    }
    case "end": {
      const img = photos.find(Boolean) || null;
      if (img && s.photos.length) { cover(ctx, ph(0), 0, 0, W, H, 1.05 + 0.05 * p, 0, 0, th); ctx.fillStyle = dark ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.7)"; ctx.fillRect(0, 0, W, H); }
      text(ctx, s.text || info.closing, W / 2, H * 0.36, font(36 * u, th.disp, { italic: true }), th.ink, { alpha: a(0.1), maxW: W * 0.8 });
      text(ctx, info.names, W / 2, H * 0.52, font(100 * u, th.script), th.ink, { alpha: a(0.4), maxW: W * 0.86 });
      ornament(ctx, W / 2, H * 0.64, 120 * u * a(0.8), th, a(0.8));
      text(ctx, [info.date, info.place].filter(Boolean).join("  ·  "), W / 2, H * 0.72, font(30 * u, th.disp), th.ink, { alpha: a(1) * 0.85, maxW: W * 0.86 });
      frameBorder(ctx, W, H, th);
      break;
    }
  }
  if (dark && s.kind !== "full") vignette(ctx, W, H, 0.35);
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function frameBorder(ctx: CanvasRenderingContext2D, W: number, H: number, th: Theme) {
  if (th.frame !== "gold" && th.frame !== "arch") return;
  ctx.save();
  ctx.strokeStyle = th.accent; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5;
  const m = H * 0.04;
  ctx.strokeRect(m, m, W - m * 2, H - m * 2);
  ctx.strokeRect(m + 7, m + 7, W - m * 2 - 14, H - m * 2 - 14);
  ctx.restore();
}

function luminance(hex: string) {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m) return 1;
  const [r, g, b] = m.map((x) => parseInt(x, 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
