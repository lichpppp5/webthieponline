// Trình chiếu ảnh: kiểu dữ liệu, các mẫu trình chiếu và hàm tự dựng chuỗi cảnh từ ảnh.

export type SceneKind = "title" | "full" | "single" | "duo" | "trio" | "polaroids" | "quote" | "end";
export type Transition = "fade" | "slide" | "zoom" | "wipe" | "blur" | "dip" | "circle" | "cut";
export type Motion = "auto" | "kenburns" | "pan" | "still";
export type Frame = "none" | "gold" | "polaroid" | "film" | "arch";
export type Particles = "none" | "stars" | "petals" | "hearts" | "confetti" | "bokeh" | "grain";

export interface Scene {
  id: string;
  kind: SceneKind;
  /** Chỉ số ảnh trong danh sách ảnh. */
  photos: number[];
  /** Chữ riêng của cảnh (cảnh trích dẫn, chú thích). Rỗng = dùng chữ chung. */
  text: string;
  dur: number;
  transition: Transition;
  motion: Motion;
}

export interface Theme {
  id: string;
  name: string;
  desc: string;
  bg: [string, string];
  ink: string;
  accent: string;
  disp: string;
  script: string;
  frame: Frame;
  particles: Particles;
  transition: Transition;
  /** Thứ tự kiểu cảnh dùng cho ảnh (lặp lại cho đến hết ảnh). */
  flow: SceneKind[];
  /** Màu xem trước trên thẻ chọn mẫu. */
  swatch: [string, string, string];
}

export interface Info {
  eyebrow: string;
  names: string;
  date: string;
  place: string;
  quote: string;
  closing: string;
}

export const THEMES: Theme[] = [
  { id: "album", name: "Album tình yêu", desc: "Mở bìa album · polaroid · cánh hoa", bg: ["#fff4f6", "#fbdfe6"], ink: "#5b2f3d", accent: "#d9667f", disp: "Cormorant Garamond", script: "Great Vibes", frame: "polaroid", particles: "petals", transition: "fade", flow: ["polaroids", "full", "single", "duo"], swatch: ["#f8c9d4", "#fff", "#d9667f"] },
  { id: "notebook", name: "Sổ tay kỷ niệm", desc: "Giấy kraft · ảnh dán băng keo · câu chuyện", bg: ["#efe2cc", "#e1cca9"], ink: "#4a3426", accent: "#a65d3a", disp: "Lora", script: "Dancing Script", frame: "polaroid", particles: "grain", transition: "slide", flow: ["single", "duo", "polaroids", "quote"], swatch: ["#e3cfac", "#fff8ea", "#a65d3a"] },
  { id: "film", name: "Thước phim xưa", desc: "Viền phim · tông sepia · hạt nhiễu", bg: ["#2a241d", "#141210"], ink: "#f1e6d2", accent: "#e2b46a", disp: "Playfair Display", script: "Great Vibes", frame: "film", particles: "grain", transition: "fade", flow: ["full", "single", "full", "trio"], swatch: ["#2a241d", "#d8c3a0", "#e2b46a"] },
  { id: "magazine", name: "Tạp chí cưới", desc: "Bố cục tạp chí · chữ lớn · khoảng trắng", bg: ["#ffffff", "#f3f0eb"], ink: "#141414", accent: "#c8402f", disp: "Playfair Display", script: "Playfair Display", frame: "none", particles: "none", transition: "wipe", flow: ["full", "duo", "single", "trio"], swatch: ["#ffffff", "#141414", "#c8402f"] },
  { id: "candle", name: "Đêm ánh nến", desc: "Nền tối ấm · khung góc hoa văn · đốm sáng", bg: ["#2b1715", "#120807"], ink: "#fbe7d0", accent: "#f0a35e", disp: "Cormorant Garamond", script: "Great Vibes", frame: "arch", particles: "bokeh", transition: "fade", flow: ["single", "full", "duo", "single"], swatch: ["#2b1715", "#f0a35e", "#fbe7d0"] },
  { id: "classic", name: "Thiệp cổ điển", desc: "Khung viền vàng kép · trang trọng", bg: ["#fbf5ea", "#efe2c8"], ink: "#4d3b22", accent: "#a88446", disp: "Playfair Display", script: "Great Vibes", frame: "gold", particles: "none", transition: "zoom", flow: ["single", "duo", "full", "trio"], swatch: ["#fbf5ea", "#c9a35c", "#4d3b22"] },
  { id: "playful", name: "Tinh nghịch", desc: "Pastel · pháo giấy · ảnh nảy", bg: ["#fff7e6", "#ffe4ef"], ink: "#3b2d5e", accent: "#7b5cff", disp: "Baloo 2", script: "Baloo 2", frame: "polaroid", particles: "confetti", transition: "slide", flow: ["polaroids", "duo", "single", "trio"], swatch: ["#ffe4ef", "#7b5cff", "#ffd24d"] },
  { id: "starry", name: "Bầu trời sao", desc: "Nền đêm · sao lấp lánh · khung vàng mảnh", bg: ["#0d1020", "#05060c"], ink: "#f5efe2", accent: "#d9b56b", disp: "Playfair Display", script: "Great Vibes", frame: "gold", particles: "stars", transition: "fade", flow: ["full", "single", "duo", "full"], swatch: ["#0d1020", "#d9b56b", "#f5efe2"] },
  { id: "minimal", name: "Tối giản", desc: "Vệt sáng quét · khung chỉ vàng · ít chữ", bg: ["#fbfaf8", "#f1eee9"], ink: "#25221f", accent: "#b59a6d", disp: "Cormorant Garamond", script: "Cormorant Garamond", frame: "none", particles: "none", transition: "fade", flow: ["full", "single", "full", "duo"], swatch: ["#fbfaf8", "#25221f", "#b59a6d"] },
];
export const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<string, Theme>;

export const KIND_LABEL: Record<SceneKind, string> = {
  title: "Thẻ mở đầu", full: "Ảnh tràn màn hình", single: "Ảnh đơn có khung", duo: "Hai ảnh", trio: "Ba ảnh",
  polaroids: "Ảnh polaroid xếp chồng", quote: "Cảnh chữ", end: "Cảnh kết",
};
export const PHOTOS_NEEDED: Record<SceneKind, number> = { title: 0, full: 1, single: 1, duo: 2, trio: 3, polaroids: 3, quote: 0, end: 0 };
export const TRANSITION_LABEL: Record<Transition, string> = { fade: "Mờ dần", dip: "Lướt qua nền", zoom: "Phóng to", slide: "Trượt ngang", wipe: "Quét ngang", circle: "Mở vòng tròn", blur: "Nhòe", cut: "Cắt thẳng" };
export const MOTION_LABEL: Record<Motion, string> = { auto: "Tự động", kenburns: "Phóng chậm", pan: "Lia ngang", still: "Đứng yên" };

export const DEFAULT_INFO: Info = {
  eyebrow: "Chúng mình sắp cưới",
  names: "Minh Khôi & Thu An",
  date: "Chủ Nhật · 10.01.2027",
  place: "Trung tâm tiệc cưới",
  quote: "Yêu là cùng nhau nhìn về một hướng.",
  closing: "Hẹn gặp bạn trong ngày vui của chúng mình",
};

let seq = 0;
const sid = () => `s${Date.now().toString(36)}${(seq++).toString(36)}`;

/** Tự dựng chuỗi cảnh: thẻ mở đầu → các cảnh ảnh theo mẫu → một cảnh chữ ở giữa → cảnh kết. */
export function autoBuild(theme: Theme, photoCount: number): Scene[] {
  const out: Scene[] = [{ id: sid(), kind: "title", photos: [], text: "", dur: 6, transition: theme.transition, motion: "auto" }];
  let i = 0, k = 0, quoted = false;
  while (i < photoCount) {
    let kind = theme.flow[k % theme.flow.length];
    k++;
    const left = photoCount - i;
    if (PHOTOS_NEEDED[kind] > left) kind = left >= 2 ? "duo" : "full";
    const n = PHOTOS_NEEDED[kind];
    if (n === 0) { out.push({ id: sid(), kind, photos: [], text: "", dur: 5, transition: theme.transition, motion: "auto" }); continue; }
    out.push({ id: sid(), kind, photos: Array.from({ length: n }, (_, j) => i + j), text: "", dur: kind === "full" ? 4.5 : kind === "single" ? 4.5 : 5.5, transition: theme.transition, motion: "auto" });
    i += n;
    if (!quoted && i >= photoCount / 2 && photoCount >= 4) { out.push({ id: sid(), kind: "quote", photos: [], text: "", dur: 5, transition: "fade", motion: "auto" }); quoted = true; }
  }
  out.push({ id: sid(), kind: "end", photos: [], text: "", dur: 6, transition: "fade", motion: "auto" });
  return out;
}

export const newScene = (kind: SceneKind, photos: number[], theme: Theme): Scene => ({ id: sid(), kind, photos, text: "", dur: 5, transition: theme.transition, motion: "auto" });
export const cloneScene = (s: Scene): Scene => ({ ...s, id: sid(), photos: [...s.photos] });
export const totalDuration = (scenes: Scene[]) => scenes.reduce((n, s) => n + s.dur, 0);
