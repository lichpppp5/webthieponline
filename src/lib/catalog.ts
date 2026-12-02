import type { CategoryId, EventItem, InvitationContent, SiteSettings } from "./types";
import samplePhotos from "./samplePhotos.json";

/** Ảnh mẫu có sẵn (Pexels, dùng thương mại miễn phí), tải bằng scripts/tai-anh-pexels.mjs. */
type BuiltinPhoto = { src: string; x?: number; y?: number };
/** Đường dẫn ảnh kèm điểm tâm đã căn sẵn (#x=..&y=..), xem src/lib/photo.ts. */
const withFocus = (p: BuiltinPhoto) => (p.x != null && p.y != null && (p.x !== 50 || p.y !== 50) ? `${p.src}#x=${p.x}&y=${p.y}` : p.src);
const FOCUS = new Map(Object.values(samplePhotos as Record<string, BuiltinPhoto[]>).flat().map((p) => [p.src, withFocus(p)]));
/** Thêm điểm tâm có sẵn cho ảnh mẫu (ảnh khác giữ nguyên). */
export const focusOf = (src: string) => FOCUS.get(src) || src;
export const BUILTIN_PHOTOS = Object.fromEntries(
  Object.entries(samplePhotos as Record<string, BuiltinPhoto[]>).map(([k, v]) => [k, v.map(withFocus)]),
) as Partial<Record<CategoryId, string[]>>;

export interface Category {
  id: CategoryId;
  label: string;
  short: string;
  two: boolean;
  n1: string;
  n2?: string;
  sub?: string;
  eyebrow: string;
  gift: string;
  rsvp: string;
  music: string;
  msg: string;
  close: string;
  wishTo: string;
}

export const CATEGORIES: Category[] = [
  { id: "cuoi", label: "Thiệp cưới", short: "Cưới", two: true, n1: "Chú rể", n2: "Cô dâu", eyebrow: "Trân trọng báo tin lễ thành hôn", gift: "Hộp mừng cưới", rsvp: "Bạn sẽ đến chung vui chứ?", music: "nhe-nhang", wishTo: "cô dâu chú rể",
    msg: "Trân trọng kính mời quý khách đến dự buổi tiệc chung vui cùng gia đình chúng tôi.", close: "Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi." },
  { id: "sinhnhat", label: "Thiệp sinh nhật", short: "Sinh nhật", two: false, n1: "Người được chúc mừng", sub: "Tuổi / dòng phụ", eyebrow: "Mời bạn dự tiệc sinh nhật", gift: "Gửi quà mừng", rsvp: "Bạn có đến dự tiệc không?", music: "vui-tuoi", wishTo: "nhân vật chính",
    msg: "Một tuổi mới, thêm một lý do để tụ họp. Rất mong có bạn cùng thổi nến!", close: "Cảm ơn bạn đã là một phần của năm vừa qua." },
  { id: "thoinoi", label: "Thôi nôi · đầy tháng", short: "Thôi nôi", two: false, n1: "Tên bé", sub: "Dòng phụ", eyebrow: "Mừng bé tròn một tuổi", gift: "Mừng bé", rsvp: "Gia đình bạn sẽ đến chứ?", music: "vui-tuoi", wishTo: "bé và gia đình",
    msg: "Bé đã tròn một tuổi! Ba mẹ trân trọng mời cô chú, anh chị đến chung vui và chứng kiến bé bốc thôi nôi.", close: "Cảm ơn mọi người đã thương yêu bé." },
  { id: "khaitruong", label: "Thiệp khai trương", short: "Khai trương", two: false, n1: "Tên cửa hàng / doanh nghiệp", sub: "Khẩu hiệu", eyebrow: "Trân trọng kính mời dự lễ khai trương", gift: "Gửi lời chúc mừng", rsvp: "Quý khách có thể tham dự chứ?", music: "trang-trong", wishTo: "chủ cửa hàng",
    msg: "Nhân dịp khai trương, chúng tôi trân trọng kính mời quý khách đến tham dự và chung vui.", close: "Rất hân hạnh được đón tiếp quý khách." },
  { id: "tangia", label: "Thiệp tân gia", short: "Tân gia", two: false, n1: "Gia chủ", sub: "Dòng phụ", eyebrow: "Mời bạn đến mừng nhà mới", gift: "Mừng tân gia", rsvp: "Bạn sẽ ghé chơi chứ?", music: "nhe-nhang", wishTo: "gia chủ",
    msg: "Gia đình chúng tôi vừa về nhà mới. Mời bạn ghé chơi, dùng bữa cơm thân mật và xem nhà.", close: "Nhà mới sẽ ấm hơn khi có bạn." },
  { id: "sukien", label: "Sự kiện · tiệc mừng", short: "Sự kiện", two: false, n1: "Tên sự kiện", sub: "Dòng phụ", eyebrow: "Thư mời", gift: "Ủng hộ chương trình", rsvp: "Bạn có tham dự không?", music: "trang-trong", wishTo: "ban tổ chức",
    msg: "Trân trọng kính mời quý vị đến tham dự chương trình cùng chúng tôi.", close: "Hẹn gặp quý vị tại sự kiện." },
];
export const CATMAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>;

export type Ornament = "hy" | "ring" | "leaf" | "star" | "blossom" | "balloon" | "cake" | "cloud" | "ribbon" | "house" | "lotus" | "wave" | "deco" | "monogram" | "moon" | "bow";
/** Bố cục trang bìa */
export type CoverLayout = "classic" | "frame" | "arch" | "round" | "split" | "editorial" | "minimal" | "folded" | "envelope" | "polaroid" | "stamp"
  /* Bộ bìa lấy ảnh làm trọng tâm (12/2026) */
  | "hero" | "korean" | "magazine" | "lacquer" | "filmstrip";
/** Hình trang trí ở góc / viền */
export type Decor = "none" | "floral" | "leaves" | "gold" | "border";
/** Chất liệu giấy */
export type Texture = "none" | "kraft" | "watercolor" | "silk" | "foil" | "linen";
/** Hiệu ứng bay trên bìa */
export type Effect = "none" | "petals" | "blossom" | "hearts" | "confetti" | "snow" | "sparkle" | "stars";
/** Cách mở thiệp */
export type Opening = "seal" | "envelope" | "curtain" | "none";
export type AlbumStyle = "grid" | "slider" | "polaroid";
/** Kiểu trang (phần thân thiệp, từ lời mời trở xuống). */
export type Skin = "soft" | "glass" | "opal" | "coquette" | "classic" | "minimal" | "editorial" | "lacquer" | "luxe" | "vintage" | "playful";
export const SKINS: [Skin, string][] = [
  ["glass", "Kính trong suốt"], ["opal", "Ngọc trai óng ánh"], ["coquette", "Nơ hồng"], ["classic", "Giấy cổ điển"], ["minimal", "Tối giản Hàn Quốc"], ["editorial", "Tạp chí"],
  ["lacquer", "Truyền thống đỏ vàng"], ["luxe", "Sang trọng đen vàng"], ["vintage", "Scrapbook vintage"], ["playful", "Vui nhộn trẻ em"], ["soft", "Nhẹ nhàng"],
];
/** Tranh minh họa khi chưa có ảnh */
export type Scene = "bloom" | "garden" | "sea" | "night" | "lotus" | "party" | "spring" | "couple" | "arch" | "hy" | "doves" | "rings" | "sunset" | "film" | "cake" | "baby" | "shop" | "home" | "gala" | "plain";

export interface Template {
  id: string;
  name: string;
  cat: CategoryId;
  style: string;
  orn: Ornament;
  isNew?: boolean;
  disp: string;
  script: string;
  body: string;
  cover: string;
  coverInk: string;
  paper: string;
  ink: string;
  muted: string;
  accent: string;
  onAccent: string;
  gold: string;
  line: string;
  card: string;
  /* Các tùy chọn bên dưới đều không bắt buộc; mẫu cũ dùng giá trị mặc định. */
  layout?: CoverLayout;
  decor?: Decor;
  texture?: Texture;
  effect?: Effect;
  opening?: Opening;
  album?: AlbumStyle;
  scene?: Scene;
  /** Tông màu để lọc trong thư viện mẫu */
  tone?: string;
  popular?: boolean;
  /** Mẫu thế hệ cũ: ẩn khỏi thư viện (quản trị bật lại được), thiệp đã tạo bằng mẫu này vẫn hoạt động. */
  legacy?: boolean;
  /** Kiểu trang phần thân thiệp (mặc định "soft"). */
  skin?: Skin;
  /** Chữ lớn trên bìa tạp chí thay cho mặc định của loại thiệp (ví dụ "Thank you"). */
  mast?: string;
  /** Dòng chữ nhỏ trên bìa thay cho dòng mặc định của loại thiệp (ví dụ "Kính mời dự lễ mừng thọ"). */
  eyebrow?: string;
  /** Ảnh minh hoạ chọn riêng cho mẫu (ảnh đầu là ảnh bìa), ưu tiên hơn ảnh chung của loại thiệp. */
  photos?: string[];
}

/** Mẫu có đang ẩn khỏi thư viện không (cấu hình của quản trị ưu tiên hơn mặc định của mẫu). */
export const isTemplateHidden = (t: Pick<Template, "legacy">, o?: { hidden?: boolean }) => o?.hidden ?? !!t.legacy;

export const TONES = ["Đỏ", "Hồng", "Trắng", "Be", "Xanh lá", "Xanh dương", "Đen vàng", "Đen trắng", "Vàng cam", "Tím", "Ngọc trai", "Mận", "Ô liu", "Đất nung", "Đêm sao"] as const;

export const TEMPLATES: Template[] = [
  /* ===== Nơ hồng (coquette): pastel, nơ ruy băng, đường khâu, rèm vải ===== */
  { id: "no-hong", skin: "coquette", name: "Nơ Hồng", cat: "cuoi", style: "Coquette", orn: "bow", isNew: true, tone: "Hồng", layout: "korean", decor: "none", effect: "hearts", opening: "curtain", album: "polaroid", photos: ["/mau/cuoi/10.jpg", "/mau/cuoi/3.jpg", "/mau/cuoi/7.jpg", "/mau/cuoi/23.jpg", "/mau/cuoi/8.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#fff1f4", coverInk: "#7a3048", paper: "#fff6f8", ink: "#6b2a40", muted: "#a07784", accent: "#e48aa6", onAccent: "#ffffff", gold: "#f6c9d6", line: "#f7dde5", card: "#ffffff" },
  { id: "ruy-bang", skin: "coquette", name: "Ruy Băng", cat: "cuoi", style: "Coquette", orn: "bow", isNew: true, tone: "Hồng", layout: "hero", decor: "none", effect: "petals", opening: "envelope", album: "slider", photos: ["/mau/cuoi/3.jpg", "/mau/cuoi/23.jpg", "/mau/cuoi/10.jpg", "/mau/cuoi/8.jpg", "/mau/cuoi/7.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#4a2533", coverInk: "#ffffff", paper: "#fff5f7", ink: "#64283c", muted: "#a07784", accent: "#d9768f", onAccent: "#ffffff", gold: "#f3c2d0", line: "#f6dbe3", card: "#ffffff" },
  { id: "tiec-no", skin: "coquette", name: "Tiệc Nơ", cat: "sinhnhat", style: "Coquette", orn: "bow", isNew: true, tone: "Hồng", layout: "polaroid", decor: "none", effect: "hearts", opening: "envelope", album: "polaroid", photos: ["/mau/sinhnhat/3.jpg", "/mau/sinhnhat/4.jpg", "/mau/sinhnhat/5.jpg", "/mau/sinhnhat/28.jpg", "/mau/sinhnhat/11.jpg"],
    disp: "'Playfair Display'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#fff0f4", coverInk: "#7a3048", paper: "#fff6f8", ink: "#6b2a40", muted: "#a07784", accent: "#e58aa8", onAccent: "#ffffff", gold: "#f7cbd8", line: "#f7dde5", card: "#ffffff" },
  { id: "be-no", skin: "coquette", name: "Bé Nơ", cat: "thoinoi", style: "Coquette", orn: "bow", isNew: true, tone: "Hồng", layout: "round", decor: "none", effect: "hearts", opening: "envelope", album: "polaroid", photos: ["/mau/thoinoi/9.jpg", "/mau/thoinoi/18.jpg", "/mau/thoinoi/25.jpg", "/mau/thoinoi/17.jpg", "/mau/thoinoi/15.jpg"],
    disp: "'Playfair Display'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#fff3f6", coverInk: "#7a3048", paper: "#fff7f9", ink: "#6b2a40", muted: "#a58290", accent: "#ec8fae", onAccent: "#ffffff", gold: "#f8d0dc", line: "#f8e0e7", card: "#ffffff" },
  /* ===== Xu hướng 2026 (Pinterest): ngọc trai óng ánh, tông mận · vang · ô liu · đất nung, trăng sao cho Gen Z ===== */
  { id: "ngoc-trai", skin: "opal", name: "Ngọc Trai", cat: "cuoi", style: "Óng ánh", orn: "ring", isNew: true, tone: "Ngọc trai", layout: "korean", decor: "none", effect: "sparkle", opening: "envelope", album: "slider", photos: ["/mau/cuoi/23.jpg", "/mau/cuoi/10.jpg", "/mau/cuoi/3.jpg", "/mau/cuoi/7.jpg", "/mau/cuoi/8.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#f7f3fa", coverInk: "#3d3550", paper: "#faf7fb", ink: "#3d3550", muted: "#8a8099", accent: "#8e7cc3", onAccent: "#ffffff", gold: "#c9b8e8", line: "#ebe4f2", card: "#ffffff" },
  { id: "anh-ngoc", skin: "opal", name: "Ánh Ngọc", cat: "cuoi", style: "Óng ánh", orn: "monogram", isNew: true, tone: "Ngọc trai", layout: "hero", decor: "none", effect: "sparkle", opening: "envelope", album: "grid", photos: ["/mau/cuoi/8.jpg", "/mau/cuoi/11.jpg", "/mau/cuoi/3.jpg", "/mau/cuoi/10.jpg", "/mau/cuoi/23.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#2e2838", coverInk: "#ffffff", paper: "#f9f6fb", ink: "#3a3349", muted: "#8a8099", accent: "#9a7fc0", onAccent: "#ffffff", gold: "#d4c4ef", line: "#ebe4f2", card: "#ffffff" },
  { id: "tuoi-bac", skin: "opal", name: "Tuổi Bạc", cat: "sinhnhat", style: "Óng ánh", orn: "star", isNew: true, tone: "Ngọc trai", layout: "hero", decor: "none", effect: "sparkle", opening: "envelope", album: "polaroid", photos: ["/mau/sinhnhat/13.jpg", "/mau/sinhnhat/3.jpg", "/mau/sinhnhat/11.jpg", "/mau/sinhnhat/28.jpg", "/mau/sinhnhat/9.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#2b2d3a", coverInk: "#ffffff", paper: "#f8f7fc", ink: "#363447", muted: "#868399", accent: "#7f8fc9", onAccent: "#ffffff", gold: "#cfd5f2", line: "#e7e6f2", card: "#ffffff" },
  { id: "man-chin", skin: "classic", name: "Mận Chín", cat: "cuoi", style: "Tông mận", orn: "monogram", isNew: true, tone: "Mận", layout: "magazine", decor: "none", effect: "petals", opening: "envelope", album: "grid", photos: ["/mau/cuoi/4.jpg", "/mau/cuoi/5.jpg", "/mau/cuoi/6.jpg", "/mau/cuoi/9.jpg", "/mau/cuoi/24.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(120% 85% at 50% 0%,#5a2048,#2a0d22)", coverInk: "#ffffff", paper: "#faf3f5", ink: "#4a1838", muted: "#8c6a7d", accent: "#6f2350", onAccent: "#fff4f8", gold: "#d9a3bd", line: "#efdde5", card: "#fffafc" },
  { id: "ruou-vang", skin: "glass", name: "Rượu Vang", cat: "cuoi", style: "Tông rượu vang", orn: "blossom", isNew: true, tone: "Mận", layout: "hero", decor: "none", effect: "petals", opening: "envelope", album: "slider", photos: ["/mau/cuoi/5.jpg", "/mau/cuoi/4.jpg", "/mau/cuoi/24.jpg", "/mau/cuoi/26.jpg", "/mau/cuoi/6.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#3a0f17", coverInk: "#ffffff", paper: "#fbf4f2", ink: "#4b1420", muted: "#93696f", accent: "#7d1d2e", onAccent: "#fff3f0", gold: "#e8b9a2", line: "#f0dcd8", card: "#ffffff" },
  { id: "o-liu", skin: "minimal", name: "Ô Liu", cat: "cuoi", style: "Tông ô liu", orn: "leaf", isNew: true, tone: "Ô liu", layout: "korean", decor: "none", effect: "petals", opening: "envelope", album: "slider", photos: ["/mau/cuoi/13.jpg", "/mau/cuoi/12.jpg", "/mau/cuoi/22.jpg", "/mau/cuoi/14.jpg", "/mau/cuoi/7.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#f5f3ea", coverInk: "#3c4129", paper: "#f5f3ea", ink: "#3c4129", muted: "#7d8068", accent: "#66703f", onAccent: "#ffffff", gold: "#c2c49a", line: "#e3e2d2", card: "#fbfaf4" },
  { id: "dat-son", skin: "classic", name: "Đất Son", cat: "cuoi", style: "Tông đất nung", orn: "leaf", isNew: true, tone: "Đất nung", layout: "editorial", decor: "none", effect: "petals", opening: "envelope", album: "grid", photos: ["/mau/cuoi/24.jpg", "/mau/cuoi/12.jpg", "/mau/cuoi/9.jpg", "/mau/cuoi/26.jpg", "/mau/cuoi/14.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#f6ece4", coverInk: "#5a2e1d", paper: "#f8efe8", ink: "#5a2e1d", muted: "#9a7462", accent: "#b0583a", onAccent: "#fff6ef", gold: "#d9a184", line: "#ecd9cc", card: "#fffaf6" },
  { id: "trang-sao", skin: "luxe", name: "Trăng Sao", cat: "cuoi", style: "Trăng sao", orn: "moon", isNew: true, tone: "Đêm sao", layout: "hero", decor: "none", effect: "stars", opening: "curtain", album: "grid", photos: ["/mau/cuoi/5.jpg", "/mau/cuoi/4.jpg", "/mau/cuoi/15.jpg", "/mau/cuoi/24.jpg", "/mau/cuoi/26.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 85% at 50% 0%,#1c2448,#070a1a)", coverInk: "#f3e6c4", paper: "#0b0f22", ink: "#ece4cf", muted: "#9a98ab", accent: "#e3c47e", onAccent: "#0b0f22", gold: "#e3c47e", line: "#1f2540", card: "#121730" },
  { id: "ngan-ha", skin: "luxe", name: "Ngân Hà", cat: "sinhnhat", style: "Trăng sao", orn: "moon", isNew: true, tone: "Đêm sao", layout: "magazine", decor: "none", effect: "stars", opening: "envelope", album: "polaroid", photos: ["/mau/sinhnhat/16.jpg", "/mau/sinhnhat/9.jpg", "/mau/sinhnhat/14.jpg", "/mau/sinhnhat/15.jpg", "/mau/sinhnhat/29.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#0c1024", coverInk: "#ffffff", paper: "#0c1024", ink: "#ebe4d2", muted: "#9c9aae", accent: "#d9bd7f", onAccent: "#0c1024", gold: "#d9bd7f", line: "#20263f", card: "#131832" },
  { id: "thien-ha", skin: "luxe", name: "Thiên Hà", cat: "sukien", style: "Trăng sao", orn: "moon", isNew: true, tone: "Đêm sao", layout: "hero", decor: "none", effect: "stars", opening: "curtain", album: "grid", photos: ["/mau/sukien/66.jpg", "/mau/sukien/65.jpg", "/mau/sukien/72.jpg", "/mau/sukien/3.jpg", "/mau/sukien/9.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#0a0d1f", coverInk: "#ffffff", paper: "#0a0d1f", ink: "#e9e3d3", muted: "#9897aa", accent: "#cfb27a", onAccent: "#0a0d1f", gold: "#cfb27a", line: "#1e2440", card: "#12162e" },
  /* ===== Bộ mẫu ảnh lớn 12/2026: ảnh tràn bìa, kiểu Hàn Quốc, tạp chí, sơn mài, cuộn phim ===== */
  { id: "nang-mai", skin: "classic", name: "Nắng Mai", cat: "cuoi", style: "Ảnh tràn bìa", orn: "ring", isNew: true, tone: "Trắng", layout: "hero", decor: "none", effect: "petals", opening: "envelope", album: "slider", photos: ["/mau/cuoi/7.jpg", "/mau/cuoi/3.jpg", "/mau/cuoi/8.jpg", "/mau/cuoi/10.jpg", "/mau/cuoi/9.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#2d2620", coverInk: "#ffffff", paper: "#fbf8f3", ink: "#2d2620", muted: "#8a7f73", accent: "#9c7b4f", onAccent: "#ffffff", gold: "#e6cf9f", line: "#ece4d8", card: "#ffffff" },
  { id: "hong-hy", skin: "lacquer", name: "Hồng Hỷ", cat: "cuoi", style: "Truyền thống", orn: "hy", isNew: true, tone: "Đỏ", layout: "lacquer", decor: "none", texture: "silk", effect: "petals", opening: "curtain", album: "grid", photos: ["/mau/cuoi/2.jpg", "/mau/cuoi/1.jpg", "/mau/cuoi/17.jpg", "/mau/cuoi/18.jpg", "/mau/cuoi/16.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(120% 85% at 50% 0%,#c3202f,#760b17)", coverInk: "#f7dc9c", paper: "#fff8f0", ink: "#5d1219", muted: "#93685a", accent: "#b3162a", onAccent: "#fff2d8", gold: "#e7bf6c", line: "#f0d9c2", card: "#fffcf6" },
  { id: "han-thanh", skin: "minimal", name: "Hàn Thanh", cat: "cuoi", style: "Pastel Hàn Quốc", orn: "ring", isNew: true, tone: "Trắng", layout: "korean", decor: "none", texture: "linen", effect: "none", opening: "envelope", album: "slider", photos: ["/mau/cuoi/11.jpg", "/mau/cuoi/9.jpg", "/mau/cuoi/10.jpg", "/mau/cuoi/3.jpg", "/mau/cuoi/23.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#faf7f2", coverInk: "#3b322b", paper: "#faf7f2", ink: "#3b322b", muted: "#8f8378", accent: "#b48a6e", onAccent: "#ffffff", gold: "#d8c0a8", line: "#eae2d8", card: "#ffffff" },
  { id: "bia-cuoi", skin: "editorial", name: "Bìa Cưới", cat: "cuoi", style: "Tạp chí", orn: "monogram", isNew: true, tone: "Đen trắng", layout: "magazine", decor: "none", effect: "none", opening: "envelope", album: "grid", photos: ["/mau/cuoi/5.jpg", "/mau/cuoi/4.jpg", "/mau/cuoi/6.jpg", "/mau/cuoi/7.jpg", "/mau/cuoi/8.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#151515", coverInk: "#ffffff", paper: "#ffffff", ink: "#151515", muted: "#6b6b6b", accent: "#b0332b", onAccent: "#ffffff", gold: "#f6e7c8", line: "#e6e2dc", card: "#faf8f5" },
  { id: "phim-xua", skin: "vintage", name: "Phim Xưa", cat: "cuoi", style: "Vintage", orn: "monogram", isNew: true, tone: "Đen vàng", layout: "filmstrip", decor: "none", effect: "none", opening: "envelope", album: "polaroid", photos: ["/mau/cuoi/12.jpg", "/mau/cuoi/13.jpg", "/mau/cuoi/14.jpg", "/mau/cuoi/15.jpg", "/mau/cuoi/26.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 85% at 50% 0%,#2a2622,#0e0d0c)", coverInk: "#f3ead8", paper: "#14120f", ink: "#efe6d4", muted: "#a39a88", accent: "#e0a04a", onAccent: "#14120f", gold: "#e0a04a", line: "#2c2925", card: "#1b1916" },
  { id: "hong-nhung", skin: "glass", name: "Hồng Nhung", cat: "cuoi", style: "Sang trọng", orn: "blossom", isNew: true, tone: "Đỏ", layout: "hero", decor: "none", effect: "petals", opening: "envelope", album: "slider", photos: ["/mau/cuoi/4.jpg", "/mau/cuoi/5.jpg", "/mau/cuoi/6.jpg", "/mau/cuoi/9.jpg", "/mau/cuoi/1.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#3d0f19", coverInk: "#ffffff", paper: "#fbf4f2", ink: "#4a1520", muted: "#94696e", accent: "#8e1f35", onAccent: "#fff3f0", gold: "#efcb94", line: "#f0dcd8", card: "#ffffff" },
  { id: "co-do", skin: "lacquer", name: "Cố Đô", cat: "cuoi", style: "Truyền thống", orn: "hy", isNew: true, tone: "Đỏ", layout: "korean", decor: "none", texture: "silk", effect: "none", opening: "envelope", album: "grid", photos: ["/mau/cuoi/19.jpg", "/mau/cuoi/17.jpg", "/mau/cuoi/20.jpg", "/mau/cuoi/21.jpg", "/mau/cuoi/16.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#fbf3ea", coverInk: "#4a1c17", paper: "#fbf3ea", ink: "#4a1c17", muted: "#946c5e", accent: "#a8302a", onAccent: "#fff6ea", gold: "#c99a54", line: "#efdcc8", card: "#fffaf3" },
  { id: "ao-dai", skin: "lacquer", name: "Áo Dài", cat: "cuoi", style: "Truyền thống", orn: "lotus", isNew: true, tone: "Xanh dương", layout: "lacquer", decor: "none", texture: "silk", effect: "sparkle", opening: "curtain", album: "slider", photos: ["/mau/cuoi/20.jpg", "/mau/cuoi/21.jpg", "/mau/cuoi/22.jpg", "/mau/cuoi/16.jpg", "/mau/cuoi/19.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(120% 85% at 50% 0%,#1d3d63,#0b1a2e)", coverInk: "#f1dca6", paper: "#f8f6f1", ink: "#1e2c44", muted: "#6c7a8f", accent: "#1f4b7a", onAccent: "#ffffff", gold: "#d8b46a", line: "#e2e4e6", card: "#ffffff" },
  { id: "song-hanh", skin: "classic", name: "Song Hành", cat: "cuoi", style: "Tối giản", orn: "leaf", isNew: true, tone: "Xanh lá", layout: "hero", decor: "none", effect: "petals", opening: "envelope", album: "slider", photos: ["/mau/cuoi/13.jpg", "/mau/cuoi/12.jpg", "/mau/cuoi/14.jpg", "/mau/cuoi/24.jpg", "/mau/cuoi/15.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#2f3a30", coverInk: "#ffffff", paper: "#f5f6f1", ink: "#2f3a30", muted: "#76806f", accent: "#5f7a5c", onAccent: "#ffffff", gold: "#eadcb5", line: "#dfe4d8", card: "#ffffff" },
  { id: "kem-sua", skin: "editorial", name: "Kem Sữa", cat: "cuoi", style: "Tạp chí", orn: "blossom", isNew: true, tone: "Hồng", layout: "magazine", decor: "none", effect: "blossom", opening: "envelope", album: "slider", photos: ["/mau/cuoi/8.jpg", "/mau/cuoi/23.jpg", "/mau/cuoi/10.jpg", "/mau/cuoi/3.jpg", "/mau/cuoi/11.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#6f4b45", coverInk: "#ffffff", paper: "#fdf8f5", ink: "#4f3631", muted: "#9a807a", accent: "#c27b6b", onAccent: "#ffffff", gold: "#fff0e3", line: "#f1e2db", card: "#ffffff" },
  { id: "tiec-vang", skin: "luxe", name: "Tiệc Vàng", cat: "sinhnhat", style: "Sang trọng", orn: "star", isNew: true, tone: "Đen vàng", layout: "hero", decor: "none", effect: "confetti", opening: "envelope", album: "grid", photos: ["/mau/sinhnhat/2.jpg", "/mau/sinhnhat/1.jpg", "/mau/sinhnhat/15.jpg", "/mau/sinhnhat/14.jpg", "/mau/sinhnhat/9.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#1a1714", coverInk: "#ffffff", paper: "#14120f", ink: "#efe6d4", muted: "#a39a88", accent: "#e2b863", onAccent: "#14120f", gold: "#e2b863", line: "#2c2925", card: "#1b1916" },
  { id: "nen-hong", skin: "minimal", name: "Nến Hồng", cat: "sinhnhat", style: "Pastel", orn: "cake", isNew: true, tone: "Hồng", layout: "korean", decor: "none", effect: "hearts", opening: "envelope", album: "polaroid", photos: ["/mau/sinhnhat/14.jpg", "/mau/sinhnhat/1.jpg", "/mau/sinhnhat/6.jpg", "/mau/sinhnhat/28.jpg", "/mau/sinhnhat/29.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#fff7f8", coverInk: "#5e3442", paper: "#fff7f8", ink: "#5e3442", muted: "#a07d88", accent: "#d46a8a", onAccent: "#ffffff", gold: "#f2b6c4", line: "#f5e1e6", card: "#ffffff" },
  { id: "so-dac-biet", skin: "editorial", name: "Số Đặc Biệt", cat: "sinhnhat", style: "Vui nhộn", orn: "balloon", isNew: true, tone: "Tím", layout: "magazine", decor: "none", effect: "confetti", opening: "envelope", album: "polaroid", photos: ["/mau/sinhnhat/12.jpg", "/mau/sinhnhat/3.jpg", "/mau/sinhnhat/11.jpg", "/mau/sinhnhat/10.jpg", "/mau/sinhnhat/7.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#3b2a6b", coverInk: "#ffffff", paper: "#fbf9ff", ink: "#2d2459", muted: "#7a72a3", accent: "#7b5cff", onAccent: "#ffffff", gold: "#ffd24d", line: "#e9e4fb", card: "#ffffff" },
  { id: "nu-cuoi", skin: "playful", name: "Nụ Cười", cat: "thoinoi", style: "Em bé", orn: "cloud", isNew: true, tone: "Xanh dương", layout: "korean", decor: "none", effect: "snow", opening: "envelope", album: "polaroid", photos: ["/mau/thoinoi/1.jpg", "/mau/thoinoi/25.jpg", "/mau/thoinoi/24.jpg", "/mau/thoinoi/9.jpg", "/mau/thoinoi/18.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#f5f9ff", coverInk: "#2c4a6e", paper: "#f5f9ff", ink: "#2c4a6e", muted: "#6c84a3", accent: "#4f8fd6", onAccent: "#ffffff", gold: "#f5c451", line: "#dce7f5", card: "#ffffff" },
  { id: "tron-mot-tuoi", skin: "playful", name: "Tròn Một Tuổi", cat: "thoinoi", style: "Ảnh tràn bìa", orn: "star", isNew: true, tone: "Vàng cam", layout: "hero", decor: "none", effect: "confetti", opening: "envelope", album: "polaroid", photos: ["/mau/thoinoi/3.jpg", "/mau/thoinoi/4.jpg", "/mau/thoinoi/10.jpg", "/mau/thoinoi/12.jpg", "/mau/thoinoi/11.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#4a3626", coverInk: "#ffffff", paper: "#fdf8f1", ink: "#56402c", muted: "#977c64", accent: "#d98c5f", onAccent: "#ffffff", gold: "#ffd27a", line: "#f0e2cf", card: "#ffffff" },
  { id: "banh-ngot", skin: "playful", name: "Bánh Ngọt", cat: "thoinoi", style: "Em bé", orn: "blossom", isNew: true, tone: "Hồng", layout: "filmstrip", decor: "none", effect: "hearts", opening: "envelope", album: "polaroid", photos: ["/mau/thoinoi/9.jpg", "/mau/thoinoi/4.jpg", "/mau/thoinoi/11.jpg", "/mau/thoinoi/1.jpg", "/mau/thoinoi/18.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#fff1f4,#fde0e8)", coverInk: "#6c3a4f", paper: "#fff9fb", ink: "#6c3a4f", muted: "#a5808e", accent: "#ec7f9f", onAccent: "#ffffff", gold: "#ec7f9f", line: "#f8e1e8", card: "#ffffff" },
  { id: "hong-van", skin: "lacquer", name: "Hồng Vận", cat: "khaitruong", style: "Đỏ vàng", orn: "ribbon", isNew: true, tone: "Đỏ", layout: "lacquer", decor: "none", texture: "silk", effect: "confetti", opening: "curtain", album: "grid", photos: ["/mau/khaitruong/18.jpg", "/mau/khaitruong/9.jpg", "/mau/khaitruong/19.jpg", "/mau/khaitruong/1.jpg", "/mau/khaitruong/2.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 85% at 50% 0%,#c3202f,#760b17)", coverInk: "#f7dc9c", paper: "#fff8f0", ink: "#5d1219", muted: "#93685a", accent: "#b3162a", onAccent: "#fff2d8", gold: "#e7bf6c", line: "#f0d9c2", card: "#fffcf6" },
  { id: "mo-cua", skin: "glass", name: "Mở Cửa", cat: "khaitruong", style: "Hiện đại", orn: "ribbon", isNew: true, tone: "Xanh lá", layout: "hero", decor: "none", effect: "confetti", opening: "envelope", album: "grid", photos: ["/mau/khaitruong/1.jpg", "/mau/khaitruong/2.jpg", "/mau/khaitruong/6.jpg", "/mau/khaitruong/3.jpg", "/mau/khaitruong/8.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#1f3b2b", coverInk: "#ffffff", paper: "#f7faf6", ink: "#1f3b2b", muted: "#6a7f70", accent: "#2f7d55", onAccent: "#ffffff", gold: "#f1c75b", line: "#dfe9e0", card: "#ffffff" },
  { id: "tiem-nho", skin: "minimal", name: "Tiệm Nhỏ", cat: "khaitruong", style: "Ấm cúng", orn: "ribbon", isNew: true, tone: "Be", layout: "korean", decor: "none", texture: "kraft", effect: "none", opening: "envelope", album: "grid", photos: ["/mau/khaitruong/6.jpg", "/mau/khaitruong/3.jpg", "/mau/khaitruong/5.jpg", "/mau/khaitruong/22.jpg", "/mau/khaitruong/23.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#faf5ee", coverInk: "#4a3426", paper: "#faf5ee", ink: "#4a3426", muted: "#8a7462", accent: "#a85a34", onAccent: "#ffffff", gold: "#d9a066", line: "#eadfce", card: "#fffdf9" },
  { id: "nha-am", skin: "minimal", name: "Nhà Ấm", cat: "tangia", style: "Tối giản", orn: "house", isNew: true, tone: "Be", layout: "korean", decor: "none", texture: "linen", effect: "none", opening: "envelope", album: "grid", photos: ["/mau/tangia/18.jpg", "/mau/tangia/19.jpg", "/mau/tangia/22.jpg", "/mau/tangia/23.jpg", "/mau/tangia/24.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#f8f4ee", coverInk: "#3d3128", paper: "#f8f4ee", ink: "#3d3128", muted: "#8a7d70", accent: "#8c6a4a", onAccent: "#ffffff", gold: "#c8a37a", line: "#e8e0d4", card: "#ffffff" },
  { id: "ve-nha-moi", skin: "glass", name: "Về Nhà Mới", cat: "tangia", style: "Ảnh tràn bìa", orn: "house", isNew: true, tone: "Vàng cam", layout: "hero", decor: "none", effect: "petals", opening: "envelope", album: "polaroid", photos: ["/mau/tangia/11.jpg", "/mau/tangia/25.jpg", "/mau/tangia/2.jpg", "/mau/tangia/20.jpg", "/mau/tangia/18.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#4a3426", coverInk: "#ffffff", paper: "#fdf8f1", ink: "#56351f", muted: "#977661", accent: "#cf6b3a", onAccent: "#ffffff", gold: "#f4c27a", line: "#f0e0cd", card: "#fffbf6" },
  { id: "da-hoi", skin: "luxe", name: "Dạ Hội", cat: "sukien", style: "Sang trọng", orn: "star", isNew: true, tone: "Đen vàng", layout: "hero", decor: "none", effect: "sparkle", opening: "curtain", album: "grid", photos: ["/mau/sukien/1.jpg", "/mau/sukien/4.jpg", "/mau/sukien/5.jpg", "/mau/sukien/2.jpg", "/mau/sukien/11.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#120e16", coverInk: "#ffffff", paper: "#110e16", ink: "#efe6d6", muted: "#a49b8b", accent: "#d6b06a", onAccent: "#110e16", gold: "#e3c27e", line: "#2b2533", card: "#18141f" },
  { id: "tri-an", skin: "editorial", name: "Tri Ân", cat: "sukien", style: "Doanh nghiệp", orn: "monogram", isNew: true, tone: "Xanh dương", layout: "magazine", decor: "none", effect: "none", opening: "none", album: "grid", photos: ["/mau/sukien/14.jpg", "/mau/sukien/16.jpg", "/mau/sukien/12.jpg", "/mau/sukien/6.jpg", "/mau/sukien/3.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#10233d", coverInk: "#ffffff", paper: "#ffffff", ink: "#10233d", muted: "#64748b", accent: "#1d5fbf", onAccent: "#ffffff", gold: "#ffffff", line: "#e2e8f0", card: "#f8fafc" },
  { id: "tat-nien-do", skin: "lacquer", name: "Tất Niên", cat: "sukien", style: "Tết · mùa xuân", orn: "blossom", isNew: true, tone: "Đỏ", layout: "lacquer", decor: "none", texture: "silk", effect: "blossom", opening: "curtain", album: "grid", photos: ["/mau/sukien/24.jpg", "/mau/sukien/26.jpg", "/mau/sukien/21.jpg", "/mau/sukien/22.jpg", "/mau/sukien/19.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 85% at 50% 0%,#c3202f,#760b17)", coverInk: "#f7dc9c", paper: "#fff8f0", ink: "#5d1219", muted: "#93685a", accent: "#b3162a", onAccent: "#fff2d8", gold: "#e7bf6c", line: "#f0d9c2", card: "#fffcf6" },
  /* ===== Thêm mẫu sự kiện: tốt nghiệp, họp lớp, Trung thu, hội thảo, ra mắt, kỷ niệm, tri ân (12/2026) ===== */
  { id: "tot-nghiep", skin: "minimal", name: "Lễ Tốt Nghiệp", cat: "sukien", style: "Tốt nghiệp", orn: "star", isNew: true, tone: "Xanh dương", layout: "korean", decor: "none", eyebrow: "Trân trọng kính mời dự lễ tốt nghiệp", effect: "sparkle", opening: "envelope", album: "grid", photos: ["/mau/sukien/30.jpg", "/mau/sukien/31.jpg", "/mau/sukien/34.jpg", "/mau/sukien/33.jpg", "/mau/sukien/35.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#f6f8fc", coverInk: "#1b2a4a", paper: "#f6f8fc", ink: "#1b2a4a", muted: "#64748b", accent: "#1f3f7a", onAccent: "#ffffff", gold: "#d4a64a", line: "#e1e7f0", card: "#ffffff" },
  { id: "thanh-xuan", skin: "minimal", name: "Thanh Xuân", cat: "sukien", style: "Tốt nghiệp", orn: "blossom", isNew: true, tone: "Trắng", layout: "hero", decor: "none", eyebrow: "Mừng lễ tốt nghiệp", effect: "petals", opening: "envelope", album: "polaroid", photos: ["/mau/sukien/32.jpg", "/mau/sukien/35.jpg", "/mau/sukien/33.jpg", "/mau/sukien/31.jpg", "/mau/sukien/30.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#2c3a4f", coverInk: "#ffffff", paper: "#fbfaf7", ink: "#2c3a4f", muted: "#7b8594", accent: "#3e6aa8", onAccent: "#ffffff", gold: "#f3d9a4", line: "#e8e6e1", card: "#ffffff" },
  { id: "hop-lop", skin: "vintage", name: "Họp Lớp", cat: "sukien", style: "Họp lớp", orn: "star", isNew: true, tone: "Be", layout: "filmstrip", decor: "none", texture: "kraft", eyebrow: "Thư mời họp lớp", effect: "sparkle", opening: "envelope", album: "polaroid", photos: ["/mau/sukien/36.jpg", "/mau/sukien/37.jpg", "/mau/sukien/38.jpg", "/mau/sukien/39.jpg", "/mau/sukien/40.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "linear-gradient(180deg,#f4ead9,#e6d3b3)", coverInk: "#4a3424", paper: "#faf5ec", ink: "#4a3424", muted: "#8b7560", accent: "#a0522d", onAccent: "#ffffff", gold: "#a0522d", line: "#eadcc6", card: "#fffaf2" },
  { id: "dem-trang-ram", skin: "lacquer", name: "Đêm Trăng Rằm", cat: "sukien", style: "Trung thu", orn: "star", isNew: true, tone: "Đỏ", layout: "hero", decor: "none", eyebrow: "Thư mời vui Tết Trung thu", effect: "sparkle", opening: "curtain", album: "grid", photos: ["/mau/sukien/44.jpg", "/mau/sukien/45.jpg", "/mau/sukien/46.jpg", "/mau/sukien/52.jpg", "/mau/sukien/53.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#3a0d12", coverInk: "#ffffff", paper: "#fff8ef", ink: "#5a1a14", muted: "#94695a", accent: "#c0392b", onAccent: "#ffffff", gold: "#f6c453", line: "#f0dcc4", card: "#fffcf6" },
  { id: "ruoc-den", skin: "lacquer", name: "Rước Đèn", cat: "sukien", style: "Trung thu", orn: "star", isNew: true, tone: "Đỏ", layout: "lacquer", decor: "none", texture: "silk", eyebrow: "Mời bé vui Tết Trung thu", effect: "sparkle", opening: "curtain", album: "grid", photos: ["/mau/sukien/47.jpg", "/mau/sukien/50.jpg", "/mau/sukien/51.jpg", "/mau/sukien/48.jpg", "/mau/sukien/54.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(120% 85% at 50% 0%,#c3202f,#760b17)", coverInk: "#f7dc9c", paper: "#fff8f0", ink: "#5d1219", muted: "#93685a", accent: "#b3162a", onAccent: "#fff2d8", gold: "#e7bf6c", line: "#f0d9c2", card: "#fffcf6" },
  { id: "hoi-thao", skin: "minimal", name: "Hội Thảo", cat: "sukien", style: "Hội thảo", orn: "monogram", isNew: true, tone: "Xanh dương", layout: "korean", decor: "none", eyebrow: "Trân trọng kính mời tham dự hội thảo", effect: "none", opening: "none", album: "grid", photos: ["/mau/sukien/56.jpg", "/mau/sukien/58.jpg", "/mau/sukien/59.jpg", "/mau/sukien/57.jpg", "/mau/sukien/64.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#f5f7fb", coverInk: "#10233d", paper: "#f5f7fb", ink: "#10233d", muted: "#64748b", accent: "#1d5fbf", onAccent: "#ffffff", gold: "#7aa7e8", line: "#e2e8f0", card: "#ffffff" },
  { id: "ra-mat", skin: "luxe", name: "Ra Mắt", cat: "sukien", style: "Ra mắt sản phẩm", orn: "star", isNew: true, tone: "Tím", layout: "hero", decor: "none", eyebrow: "Thư mời sự kiện ra mắt", effect: "sparkle", opening: "curtain", album: "grid", photos: ["/mau/sukien/61.jpg", "/mau/sukien/60.jpg", "/mau/sukien/62.jpg", "/mau/sukien/63.jpg", "/mau/sukien/64.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#0e0b1f", coverInk: "#ffffff", paper: "#0f0d1c", ink: "#ece8ff", muted: "#a39fc0", accent: "#8b6cff", onAccent: "#ffffff", gold: "#6ee7ff", line: "#25213d", card: "#17142b" },
  { id: "ky-niem-vang", skin: "luxe", name: "Kỷ Niệm Vàng", cat: "sukien", style: "Kỷ niệm thành lập", orn: "deco", isNew: true, tone: "Đen vàng", layout: "lacquer", decor: "none", texture: "foil", eyebrow: "Trân trọng kính mời dự lễ kỷ niệm", effect: "sparkle", opening: "curtain", album: "grid", photos: ["/mau/sukien/65.jpg", "/mau/sukien/66.jpg", "/mau/sukien/70.jpg", "/mau/sukien/71.jpg", "/mau/sukien/72.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 85% at 50% 0%,#24211c,#0b0a09)", coverInk: "#ecd39c", paper: "#11100e", ink: "#efe4cc", muted: "#a39780", accent: "#d9b56b", onAccent: "#11100e", gold: "#d9b56b", line: "#2e2a23", card: "#181614" },
  { id: "tri-an-kh", skin: "editorial", name: "Tri Ân Khách Hàng", cat: "sukien", style: "Tri ân", orn: "deco", isNew: true, tone: "Hồng", layout: "magazine", decor: "none", mast: "Thank you", effect: "confetti", opening: "envelope", album: "grid", photos: ["/mau/sukien/67.jpg", "/mau/sukien/68.jpg", "/mau/sukien/72.jpg", "/mau/sukien/41.jpg", "/mau/sukien/42.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#3b1f2b", coverInk: "#ffffff", paper: "#fff8f8", ink: "#4a2a35", muted: "#9a7a85", accent: "#c2456e", onAccent: "#ffffff", gold: "#ffe2a8", line: "#f2e0e4", card: "#ffffff" },
  /* ===== Thêm mẫu sinh nhật, mừng thọ, thôi nôi, đầy tháng (12/2026) ===== */
  { id: "mung-tho", skin: "lacquer", eyebrow: "Kính mời dự lễ mừng thọ", name: "Mừng Thọ", cat: "sinhnhat", style: "Mừng thọ", orn: "lotus", isNew: true, tone: "Đỏ", layout: "lacquer", decor: "none", texture: "silk", effect: "blossom", opening: "curtain", album: "grid", photos: ["/mau/sinhnhat/19.jpg", "/mau/sinhnhat/21.jpg", "/mau/sinhnhat/17.jpg", "/mau/sinhnhat/18.jpg", "/mau/sinhnhat/23.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(120% 85% at 50% 0%,#c3202f,#760b17)", coverInk: "#f7dc9c", paper: "#fff8f0", ink: "#5d1219", muted: "#93685a", accent: "#b3162a", onAccent: "#fff2d8", gold: "#e7bf6c", line: "#f0d9c2", card: "#fffcf6" },
  { id: "phuc-tho", skin: "minimal", eyebrow: "Kính mời dự lễ mừng thọ", name: "Phúc Thọ", cat: "sinhnhat", style: "Mừng thọ", orn: "lotus", isNew: true, tone: "Be", layout: "korean", decor: "none", texture: "silk", effect: "none", opening: "envelope", album: "grid", photos: ["/mau/sinhnhat/17.jpg", "/mau/sinhnhat/20.jpg", "/mau/sinhnhat/24.jpg", "/mau/sinhnhat/18.jpg", "/mau/sinhnhat/22.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#fbf6ec", coverInk: "#4a3420", paper: "#fbf6ec", ink: "#4a3420", muted: "#8e7862", accent: "#a8742f", onAccent: "#ffffff", gold: "#d4a95c", line: "#eee2cd", card: "#fffbf3" },
  { id: "hong-phan", skin: "classic", name: "Hồng Phấn", cat: "sinhnhat", style: "Ảnh tràn bìa", orn: "cake", isNew: true, tone: "Hồng", layout: "hero", decor: "none", effect: "hearts", opening: "envelope", album: "polaroid", photos: ["/mau/sinhnhat/3.jpg", "/mau/sinhnhat/13.jpg", "/mau/sinhnhat/11.jpg", "/mau/sinhnhat/10.jpg", "/mau/sinhnhat/16.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#5a2a3c", coverInk: "#ffffff", paper: "#fff7f9", ink: "#5e3442", muted: "#a07d88", accent: "#d65f86", onAccent: "#ffffff", gold: "#ffd1de", line: "#f5e1e6", card: "#ffffff" },
  { id: "be-yeu", skin: "playful", name: "Bé Yêu", cat: "sinhnhat", style: "Trẻ em", orn: "balloon", isNew: true, tone: "Xanh dương", layout: "korean", decor: "none", effect: "confetti", opening: "envelope", album: "polaroid", photos: ["/mau/sinhnhat/4.jpg", "/mau/sinhnhat/5.jpg", "/mau/sinhnhat/8.jpg", "/mau/sinhnhat/7.jpg", "/mau/sinhnhat/6.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#f4f8ff", coverInk: "#2c3f6e", paper: "#f4f8ff", ink: "#2c3f6e", muted: "#6c7ea3", accent: "#5b7ff0", onAccent: "#ffffff", gold: "#ffc94d", line: "#dde6f7", card: "#ffffff" },
  { id: "dem-tiec", skin: "vintage", name: "Đêm Tiệc", cat: "sinhnhat", style: "Tiệc đêm", orn: "star", isNew: true, tone: "Tím", layout: "filmstrip", decor: "none", effect: "sparkle", opening: "curtain", album: "polaroid", photos: ["/mau/sinhnhat/2.jpg", "/mau/sinhnhat/9.jpg", "/mau/sinhnhat/15.jpg", "/mau/sinhnhat/27.jpg", "/mau/sinhnhat/1.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 85% at 50% 0%,#2b1748,#0e0a1a)", coverInk: "#f6e9ff", paper: "#120e1d", ink: "#f1e8ff", muted: "#a99cc0", accent: "#ff4fb3", onAccent: "#ffffff", gold: "#ff8fd0", line: "#2c2342", card: "#1a1528" },
  { id: "bong-xanh", skin: "playful", name: "Bóng Xanh", cat: "sinhnhat", style: "Tạp chí", orn: "balloon", isNew: true, tone: "Xanh dương", layout: "magazine", decor: "none", effect: "confetti", opening: "envelope", album: "polaroid", photos: ["/mau/sinhnhat/12.jpg", "/mau/sinhnhat/5.jpg", "/mau/sinhnhat/4.jpg", "/mau/sinhnhat/8.jpg", "/mau/sinhnhat/26.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#22345c", coverInk: "#ffffff", paper: "#f6f9ff", ink: "#22345c", muted: "#6c7ea3", accent: "#3f6fd8", onAccent: "#ffffff", gold: "#ffffff", line: "#dde6f7", card: "#ffffff" },
  { id: "day-thang", skin: "minimal", eyebrow: "Mừng bé đầy tháng", name: "Đầy Tháng", cat: "thoinoi", style: "Sơ sinh", orn: "cloud", isNew: true, tone: "Trắng", layout: "korean", decor: "none", texture: "linen", effect: "none", opening: "envelope", album: "slider", photos: ["/mau/thoinoi/17.jpg", "/mau/thoinoi/14.jpg", "/mau/thoinoi/15.jpg", "/mau/thoinoi/16.jpg", "/mau/thoinoi/21.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#faf7f2", coverInk: "#4a3e36", paper: "#faf7f2", ink: "#4a3e36", muted: "#8f8378", accent: "#b89068", onAccent: "#ffffff", gold: "#e3c8a6", line: "#ece5db", card: "#ffffff" },
  { id: "hoang-tu-nho", skin: "playful", name: "Hoàng Tử Nhỏ", cat: "thoinoi", style: "Bé trai", orn: "star", isNew: true, tone: "Xanh dương", layout: "hero", decor: "none", effect: "snow", opening: "envelope", album: "polaroid", photos: ["/mau/thoinoi/5.jpg", "/mau/thoinoi/6.jpg", "/mau/thoinoi/4.jpg", "/mau/thoinoi/3.jpg", "/mau/thoinoi/13.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#18304f", coverInk: "#ffffff", paper: "#f5f9ff", ink: "#1f3654", muted: "#6c84a3", accent: "#3c78c4", onAccent: "#ffffff", gold: "#f5cf6b", line: "#dce7f5", card: "#ffffff" },
  { id: "cong-chua", skin: "playful", name: "Công Chúa Nhỏ", cat: "thoinoi", style: "Bé gái", orn: "blossom", isNew: true, tone: "Hồng", layout: "hero", decor: "none", effect: "blossom", opening: "envelope", album: "polaroid", photos: ["/mau/thoinoi/7.jpg", "/mau/thoinoi/9.jpg", "/mau/thoinoi/24.jpg", "/mau/thoinoi/18.jpg", "/mau/thoinoi/26.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#5c3346", coverInk: "#ffffff", paper: "#fff8fa", ink: "#5c3346", muted: "#a5808e", accent: "#e0749a", onAccent: "#ffffff", gold: "#ffd6e2", line: "#f8e1e8", card: "#ffffff" },
  { id: "me-va-be", skin: "minimal", name: "Mẹ Và Bé", cat: "thoinoi", style: "Gia đình", orn: "blossom", isNew: true, tone: "Hồng", layout: "korean", decor: "none", effect: "hearts", opening: "envelope", album: "polaroid", photos: ["/mau/thoinoi/20.jpg", "/mau/thoinoi/19.jpg", "/mau/thoinoi/8.jpg", "/mau/thoinoi/22.jpg", "/mau/thoinoi/21.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#fff7f6", coverInk: "#6a3d45", paper: "#fff7f6", ink: "#6a3d45", muted: "#a5838a", accent: "#e07a86", onAccent: "#ffffff", gold: "#f7c26b", line: "#f6e2e2", card: "#ffffff" },
  { id: "tuoi-len-mot", skin: "playful", name: "Tuổi Lên Một", cat: "thoinoi", style: "Tạp chí", orn: "star", isNew: true, tone: "Xanh lá", layout: "magazine", decor: "none", effect: "confetti", opening: "envelope", album: "polaroid", photos: ["/mau/thoinoi/10.jpg", "/mau/thoinoi/26.jpg", "/mau/thoinoi/12.jpg", "/mau/thoinoi/23.jpg", "/mau/thoinoi/1.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#2b4430", coverInk: "#ffffff", paper: "#f6f9f4", ink: "#2b4430", muted: "#6c7f6f", accent: "#4f8a5c", onAccent: "#ffffff", gold: "#ffffff", line: "#dfe8dc", card: "#ffffff" },
  { id: "loc-xuan", skin: "lacquer", name: "Lộc Xuân", cat: "thoinoi", style: "Truyền thống", orn: "star", isNew: true, tone: "Đỏ", layout: "lacquer", decor: "none", texture: "silk", effect: "blossom", opening: "curtain", album: "grid", photos: ["/mau/thoinoi/2.jpg", "/mau/thoinoi/8.jpg", "/mau/thoinoi/13.jpg", "/mau/thoinoi/5.jpg", "/mau/thoinoi/6.jpg"],
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 85% at 50% 0%,#c3202f,#760b17)", coverInk: "#f7dc9c", paper: "#fff8f0", ink: "#5d1219", muted: "#93685a", accent: "#b3162a", onAccent: "#fff2d8", gold: "#e7bf6c", line: "#f0d9c2", card: "#fffcf6" },
  /* ===== Thêm mẫu khai trương & tân gia (12/2026) ===== */
  { id: "tiem-hoa", skin: "minimal", name: "Tiệm Hoa", cat: "khaitruong", style: "Pastel", orn: "blossom", isNew: true, tone: "Hồng", layout: "korean", decor: "none", effect: "blossom", opening: "envelope", album: "polaroid", photos: ["/mau/khaitruong/10.jpg", "/mau/khaitruong/9.jpg", "/mau/khaitruong/11.jpg", "/mau/khaitruong/12.jpg", "/mau/khaitruong/13.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#f7f8f4", coverInk: "#2f3d33", paper: "#f7f8f4", ink: "#2f3d33", muted: "#75806f", accent: "#c46a7d", onAccent: "#ffffff", gold: "#9fb59a", line: "#e2e8dc", card: "#ffffff" },
  { id: "ca-phe", skin: "vintage", name: "Cà Phê", cat: "khaitruong", style: "Vintage", orn: "ribbon", isNew: true, tone: "Đen vàng", layout: "filmstrip", decor: "none", effect: "sparkle", opening: "envelope", album: "polaroid", photos: ["/mau/khaitruong/4.jpg", "/mau/khaitruong/7.jpg", "/mau/khaitruong/5.jpg", "/mau/khaitruong/23.jpg", "/mau/khaitruong/25.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 85% at 50% 0%,#3a2a20,#16100c)", coverInk: "#f3e6d3", paper: "#18120e", ink: "#efe3d1", muted: "#a8957f", accent: "#d39b5a", onAccent: "#18120e", gold: "#d39b5a", line: "#2e241d", card: "#1f1813" },
  { id: "cat-bang", skin: "editorial", name: "Cắt Băng", cat: "khaitruong", style: "Tạp chí", orn: "ribbon", isNew: true, tone: "Đen trắng", layout: "magazine", decor: "none", effect: "confetti", opening: "envelope", album: "grid", photos: ["/mau/khaitruong/19.jpg", "/mau/khaitruong/18.jpg", "/mau/khaitruong/20.jpg", "/mau/khaitruong/21.jpg", "/mau/khaitruong/16.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#1c1c1c", coverInk: "#ffffff", paper: "#ffffff", ink: "#1c1c1c", muted: "#6b6b6b", accent: "#c8a24a", onAccent: "#ffffff", gold: "#ffffff", line: "#e6e2dc", card: "#faf8f5" },
  { id: "tham-my", skin: "classic", name: "Spa & Salon", cat: "khaitruong", style: "Sang trọng", orn: "blossom", isNew: true, tone: "Be", layout: "hero", decor: "none", effect: "sparkle", opening: "curtain", album: "grid", photos: ["/mau/khaitruong/14.jpg", "/mau/khaitruong/24.jpg", "/mau/khaitruong/26.jpg", "/mau/khaitruong/15.jpg", "/mau/khaitruong/8.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#2b2520", coverInk: "#ffffff", paper: "#fbf7f2", ink: "#3a302a", muted: "#8c7f73", accent: "#a9825a", onAccent: "#ffffff", gold: "#ead2a8", line: "#ece2d6", card: "#ffffff" },
  { id: "phong-cach", skin: "editorial", name: "Phong Cách", cat: "khaitruong", style: "Hiện đại", orn: "monogram", isNew: true, tone: "Xanh dương", layout: "hero", decor: "none", effect: "confetti", opening: "envelope", album: "grid", photos: ["/mau/khaitruong/17.jpg", "/mau/khaitruong/16.jpg", "/mau/khaitruong/24.jpg", "/mau/khaitruong/22.jpg", "/mau/khaitruong/6.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#13243a", coverInk: "#ffffff", paper: "#f7f9fc", ink: "#13243a", muted: "#64748b", accent: "#2f5f9e", onAccent: "#ffffff", gold: "#f2d48a", line: "#e2e8f0", card: "#ffffff" },
  { id: "ban-tiec", skin: "vintage", name: "Bàn Tiệc", cat: "khaitruong", style: "Ấm cúng", orn: "ribbon", isNew: true, tone: "Vàng cam", layout: "korean", decor: "none", texture: "kraft", effect: "none", opening: "envelope", album: "slider", photos: ["/mau/khaitruong/25.jpg", "/mau/khaitruong/26.jpg", "/mau/khaitruong/22.jpg", "/mau/khaitruong/7.jpg", "/mau/khaitruong/5.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#fbf5ec", coverInk: "#4a3020", paper: "#fbf5ec", ink: "#4a3020", muted: "#8e7562", accent: "#c0643c", onAccent: "#ffffff", gold: "#e0a95c", line: "#efe1cf", card: "#fffaf3" },
  { id: "an-cu", skin: "lacquer", name: "An Cư", cat: "tangia", style: "Truyền thống", orn: "house", isNew: true, tone: "Đỏ", layout: "lacquer", decor: "none", texture: "silk", effect: "blossom", opening: "curtain", album: "grid", photos: ["/mau/tangia/2.jpg", "/mau/tangia/3.jpg", "/mau/tangia/5.jpg", "/mau/tangia/4.jpg", "/mau/tangia/6.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(120% 85% at 50% 0%,#c3202f,#760b17)", coverInk: "#f7dc9c", paper: "#fff8f0", ink: "#5d1219", muted: "#93685a", accent: "#b3162a", onAccent: "#fff2d8", gold: "#e7bf6c", line: "#f0d9c2", card: "#fffcf6" },
  { id: "chuyen-nha", skin: "classic", name: "Chuyển Nhà", cat: "tangia", style: "Ảnh tràn bìa", orn: "house", isNew: true, tone: "Be", layout: "hero", decor: "none", effect: "petals", opening: "envelope", album: "polaroid", photos: ["/mau/tangia/12.jpg", "/mau/tangia/26.jpg", "/mau/tangia/25.jpg", "/mau/tangia/7.jpg", "/mau/tangia/9.jpg"],
    disp: "'Lora'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "#3e2f25", coverInk: "#ffffff", paper: "#faf6f0", ink: "#4a3426", muted: "#8a7462", accent: "#b0643c", onAccent: "#ffffff", gold: "#f2c27a", line: "#eadfce", card: "#fffdf9" },
  { id: "mam-com", skin: "vintage", name: "Mâm Cơm", cat: "tangia", style: "Ấm cúng", orn: "house", isNew: true, tone: "Vàng cam", layout: "korean", decor: "none", texture: "linen", effect: "none", opening: "envelope", album: "grid", photos: ["/mau/tangia/12.jpg", "/mau/tangia/11.jpg", "/mau/tangia/13.jpg", "/mau/tangia/15.jpg", "/mau/tangia/16.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "#fbf5ee", coverInk: "#4f2f1f", paper: "#fbf5ee", ink: "#4f2f1f", muted: "#937462", accent: "#c0643c", onAccent: "#ffffff", gold: "#e4a55c", line: "#efdfcc", card: "#fffaf4" },
  { id: "to-am-moi", skin: "editorial", name: "Tổ Ấm Mới", cat: "tangia", style: "Tạp chí", orn: "house", isNew: true, tone: "Trắng", layout: "magazine", decor: "none", effect: "petals", opening: "envelope", album: "grid", photos: ["/mau/tangia/21.jpg", "/mau/tangia/18.jpg", "/mau/tangia/22.jpg", "/mau/tangia/19.jpg", "/mau/tangia/24.jpg"],
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#2f3a33", coverInk: "#ffffff", paper: "#ffffff", ink: "#25302a", muted: "#6c7a70", accent: "#5b7f63", onAccent: "#ffffff", gold: "#ffffff", line: "#e3e8e3", card: "#f8faf8" },
  { id: "goc-xanh", skin: "vintage", name: "Góc Xanh", cat: "tangia", style: "Sân vườn", orn: "leaf", isNew: true, tone: "Xanh lá", layout: "filmstrip", decor: "none", effect: "petals", opening: "envelope", album: "polaroid", photos: ["/mau/tangia/23.jpg", "/mau/tangia/22.jpg", "/mau/tangia/24.jpg", "/mau/tangia/20.jpg", "/mau/tangia/19.jpg"],
    disp: "'Lora'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#eef3e8,#dde8d4)", coverInk: "#2f4a34", paper: "#f6f8f2", ink: "#2f4a34", muted: "#6c7d6c", accent: "#5f8a5c", onAccent: "#ffffff", gold: "#5f8a5c", line: "#dbe3d2", card: "#fbfcf8" },
  { id: "sum-vay", skin: "glass", name: "Sum Vầy", cat: "tangia", style: "Gia đình", orn: "house", isNew: true, tone: "Xanh lá", layout: "hero", decor: "none", effect: "petals", opening: "envelope", album: "grid", photos: ["/mau/tangia/6.jpg", "/mau/tangia/7.jpg", "/mau/tangia/8.jpg", "/mau/tangia/11.jpg", "/mau/tangia/9.jpg"],
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "#24332a", coverInk: "#ffffff", paper: "#f6f8f3", ink: "#24332a", muted: "#6f7e72", accent: "#4f7b5a", onAccent: "#ffffff", gold: "#f0d79a", line: "#dfe6dc", card: "#ffffff" },
  { id: "hong-diep", legacy: true, name: "Hồng Điệp", cat: "cuoi", style: "Truyền thống", orn: "hy", tone: "Đỏ", effect: "petals", decor: "gold", disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(circle at 50% 30%,#a3202a,#6d0f16)", coverInk: "#f6dfa6", paper: "#fffaf2", ink: "#5a1216", muted: "#8f6a5c", accent: "#b3122b", onAccent: "#fff4dc", gold: "#e2bd6b", line: "#ecd9c2", card: "#fffdf8" },
  { id: "lua-trang", legacy: true, name: "Lụa Trắng", cat: "cuoi", style: "Tối giản", orn: "ring", tone: "Trắng", texture: "silk", disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Cormorant Garamond'",
    cover: "#efebe4", coverInk: "#2c2824", paper: "#fbfaf7", ink: "#2a2622", muted: "#857c72", accent: "#8c7148", onAccent: "#fbfaf7", gold: "#a88a5a", line: "#e5dfd5", card: "#ffffff" },
  { id: "vuon-xanh", legacy: true, name: "Vườn Xanh", cat: "cuoi", style: "Sân vườn", orn: "leaf", tone: "Xanh lá", decor: "leaves", scene: "garden", disp: "'Lora'", script: "'Dancing Script'", body: "'Lora'",
    cover: "linear-gradient(180deg,#e3ead9,#cfdcc4)", coverInk: "#2f4a34", paper: "#f6f8f2", ink: "#2f4a34", muted: "#6c7d6c", accent: "#4f7b4c", onAccent: "#f6f8f2", gold: "#5f8a5c", line: "#dbe3d2", card: "#fbfcf8" },
  { id: "dem-sao", legacy: true, name: "Đêm Sao", cat: "cuoi", style: "Sang trọng", orn: "star", tone: "Xanh dương", effect: "sparkle", scene: "night", disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(circle at 50% 20%,#1d2a4a,#0a1020)", coverInk: "#ecd9a6", paper: "#10172a", ink: "#efe6cf", muted: "#a8a28c", accent: "#d8b86a", onAccent: "#10172a", gold: "#d8b86a", line: "#2a3450", card: "#141d33" },
  { id: "hoa-dao", legacy: true, name: "Hoa Đào", cat: "cuoi", style: "Pastel Hàn Quốc", orn: "blossom", tone: "Hồng", effect: "blossom", decor: "floral", scene: "bloom", disp: "'Cormorant Garamond'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#fde8ec,#f8d3db)", coverInk: "#7a3b4d", paper: "#fff7f8", ink: "#6b3a4a", muted: "#a07b86", accent: "#d7708a", onAccent: "#ffffff", gold: "#e39aac", line: "#f3dbe1", card: "#ffffff" },
  { id: "bong-bay", legacy: true, name: "Bóng Bay", cat: "sinhnhat", style: "Vui nhộn", orn: "balloon", tone: "Vàng cam", effect: "confetti", scene: "party", disp: "'Baloo 2'", script: "'Baloo 2'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(160deg,#ffd75e,#ff9f6e)", coverInk: "#2b2a5e", paper: "#fffdf5", ink: "#2b2a5e", muted: "#6d6b95", accent: "#ef4b5a", onAccent: "#ffffff", gold: "#2b2a5e", line: "#f1e6c8", card: "#ffffff" },
  { id: "kem-dau", legacy: true, name: "Kem Dâu", cat: "sinhnhat", style: "Pastel", orn: "cake", tone: "Hồng", effect: "hearts", disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#ffe3ee,#d8f3ea)", coverInk: "#5a3a56", paper: "#fff8fb", ink: "#5a3a56", muted: "#8d7390", accent: "#e2668f", onAccent: "#ffffff", gold: "#5cb39d", line: "#f2dde6", card: "#ffffff" },
  { id: "may-nho", legacy: true, name: "Mây Nhỏ", cat: "thoinoi", style: "Em bé", orn: "cloud", tone: "Xanh dương", effect: "snow", disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#d6e8fb,#f3f8ff)", coverInk: "#2c4a6e", paper: "#f6f9ff", ink: "#2c4a6e", muted: "#6c84a3", accent: "#4f8fd6", onAccent: "#ffffff", gold: "#f2b84b", line: "#dce7f5", card: "#ffffff" },
  { id: "hong-phat", legacy: true, name: "Hồng Phát", cat: "khaitruong", style: "Đỏ vàng", orn: "ribbon", tone: "Đỏ", effect: "confetti", disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(160deg,#c8161f,#8c0c12)", coverInk: "#ffe08a", paper: "#fffaf0", ink: "#6f1010", muted: "#94675a", accent: "#c8161f", onAccent: "#fff6d8", gold: "#f0c24b", line: "#f0dfc0", card: "#ffffff" },
  { id: "nha-moi", legacy: true, name: "Nhà Mới", cat: "tangia", style: "Ấm cúng", orn: "house", tone: "Be", texture: "kraft", disp: "'Lora'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#f1e4d2,#e4d0b6)", coverInk: "#4a3426", paper: "#faf6f0", ink: "#4a3426", muted: "#8a7462", accent: "#a85a34", onAccent: "#ffffff", gold: "#7d8b4a", line: "#eadfce", card: "#fffdf9" },
  { id: "gala-dem", legacy: true, name: "Gala Đêm", cat: "sukien", style: "Sang trọng", orn: "star", tone: "Đen vàng", effect: "sparkle", decor: "gold", disp: "'Cormorant Garamond'", script: "'Cormorant Garamond'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(circle at 50% 0%,#2a2620,#0b0b0b)", coverInk: "#e8d4ae", paper: "#121110", ink: "#efe6d6", muted: "#a49b8b", accent: "#d6b98c", onAccent: "#121110", gold: "#d6b98c", line: "#2c2925", card: "#191816" },
  { id: "xuan-hy", legacy: true, name: "Xuân Hỷ", cat: "cuoi", style: "Truyền thống", orn: "blossom", tone: "Vàng cam", effect: "blossom", disp: "'Playfair Display'", script: "'Dancing Script'", body: "'Lora'",
    cover: "linear-gradient(180deg,#fbe9d0,#f4cfa1)", coverInk: "#7a2a12", paper: "#fffaf3", ink: "#5e2412", muted: "#9a7058", accent: "#c0392b", onAccent: "#fff8ee", gold: "#d98c3a", line: "#f1dcc4", card: "#ffffff" },
  /* ===== Bộ mẫu mới: bố cục, trang trí, hiệu ứng và cách mở thiệp khác nhau ===== */
  { id: "sen-hong", skin: "lacquer", name: "Sen Hồng", cat: "cuoi", style: "Truyền thống", orn: "lotus", isNew: true, tone: "Đỏ", layout: "frame", decor: "gold", texture: "silk", effect: "petals", opening: "curtain", album: "polaroid", scene: "lotus",
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(120% 80% at 50% 0%,#c2283f,#7d0f22)", coverInk: "#fbe3b0", paper: "#fff8f3", ink: "#5c1420", muted: "#94695e", accent: "#b81d3a", onAccent: "#fff3dc", gold: "#e6be6e", line: "#efd8c8", card: "#fffdf9" },
  { id: "tinh-khoi", skin: "minimal", name: "Tinh Khôi", cat: "cuoi", style: "Tối giản", orn: "monogram", isNew: true, tone: "Trắng", layout: "minimal", texture: "linen", opening: "envelope", album: "slider",
    disp: "'Cormorant Garamond'", script: "'Cormorant Garamond'", body: "'Be Vietnam Pro'",
    cover: "#fbfaf8", coverInk: "#25221f", paper: "#fbfaf8", ink: "#25221f", muted: "#8b847b", accent: "#25221f", onAccent: "#fbfaf8", gold: "#b59a6d", line: "#e7e2da", card: "#ffffff" },
  { id: "anh-dao", skin: "classic", name: "Anh Đào", cat: "cuoi", style: "Pastel Hàn Quốc", orn: "blossom", isNew: true, tone: "Hồng", layout: "arch", decor: "floral", texture: "watercolor", effect: "blossom", opening: "envelope", album: "slider", scene: "bloom",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#fff4f6,#fde3ea)", coverInk: "#7c3d52", paper: "#fffafb", ink: "#6a3a4b", muted: "#a5808c", accent: "#e07a96", onAccent: "#ffffff", gold: "#f0a8ba", line: "#f6e0e6", card: "#ffffff" },
  { id: "mau-nuoc", legacy: true, name: "Màu Nước", cat: "cuoi", style: "Hoa màu nước", orn: "blossom", isNew: true, tone: "Tím", layout: "round", decor: "floral", texture: "watercolor", effect: "petals", opening: "envelope", album: "polaroid", scene: "bloom",
    disp: "'Cormorant Garamond'", script: "'Dancing Script'", body: "'Lora'",
    cover: "linear-gradient(180deg,#f7f3fb,#ece4f6)", coverInk: "#4b3a63", paper: "#fbf9fd", ink: "#45385a", muted: "#8a7f9c", accent: "#8a6bb8", onAccent: "#ffffff", gold: "#c7a6e0", line: "#e9e1f2", card: "#ffffff" },
  { id: "co-dien", legacy: true, name: "Cổ Điển", cat: "cuoi", style: "Vintage", orn: "ring", isNew: true, tone: "Be", layout: "frame", decor: "border", texture: "kraft", effect: "none", opening: "seal", album: "polaroid",
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "linear-gradient(180deg,#f3e7d3,#e8d6b8)", coverInk: "#4a3322", paper: "#f7efe2", ink: "#4a3322", muted: "#8b735d", accent: "#8a5a3b", onAccent: "#f7efe2", gold: "#a5814f", line: "#e3d3b9", card: "#fbf6ec" },
  { id: "moc-mac", legacy: true, name: "Mộc Mạc", cat: "cuoi", style: "Boho giấy kraft", orn: "leaf", isNew: true, tone: "Be", layout: "arch", decor: "leaves", texture: "kraft", effect: "petals", opening: "envelope", album: "grid", scene: "garden",
    disp: "'Lora'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#e9dcc6,#d9c4a3)", coverInk: "#4b3626", paper: "#f4ece0", ink: "#4b3626", muted: "#86705a", accent: "#b0643c", onAccent: "#fff8ef", gold: "#7f8a55", line: "#e2d4be", card: "#faf5ec" },
  { id: "hoang-kim", skin: "luxe", name: "Hoàng Kim", cat: "cuoi", style: "Sang trọng", orn: "deco", isNew: true, tone: "Đen vàng", layout: "frame", decor: "gold", texture: "foil", effect: "sparkle", opening: "curtain", album: "grid", scene: "night",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 80% at 50% 0%,#24211c,#0b0a09)", coverInk: "#ecd39c", paper: "#11100e", ink: "#efe4cc", muted: "#a39780", accent: "#d9b56b", onAccent: "#11100e", gold: "#d9b56b", line: "#2e2a23", card: "#181614" },
  { id: "bien-xanh", legacy: true, name: "Biển Xanh", cat: "cuoi", style: "Biển", orn: "wave", isNew: true, tone: "Xanh dương", layout: "split", effect: "sparkle", opening: "envelope", album: "slider", scene: "sea",
    disp: "'Playfair Display'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#f2f9fb,#e3f1f5)", coverInk: "#1f4a5c", paper: "#f7fbfc", ink: "#1f4a5c", muted: "#6c8b97", accent: "#2a8aa8", onAccent: "#ffffff", gold: "#f0b77a", line: "#d9ebf0", card: "#ffffff" },
  { id: "tap-chi", skin: "editorial", name: "Tạp Chí", cat: "cuoi", style: "Hiện đại", orn: "monogram", isNew: true, tone: "Trắng", layout: "editorial", texture: "none", effect: "none", opening: "envelope", album: "grid", scene: "plain",
    disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "#f6f3ee", coverInk: "#141414", paper: "#ffffff", ink: "#141414", muted: "#6e6e6e", accent: "#c8402f", onAccent: "#ffffff", gold: "#c8402f", line: "#e6e2dc", card: "#faf8f5" },
  { id: "phao-giay", legacy: true, name: "Pháo Giấy", cat: "sinhnhat", style: "Vui nhộn", orn: "balloon", isNew: true, tone: "Tím", layout: "round", effect: "confetti", opening: "envelope", album: "polaroid", scene: "party",
    disp: "'Baloo 2'", script: "'Baloo 2'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(160deg,#7b5cff,#ff6fb5)", coverInk: "#ffffff", paper: "#fbf9ff", ink: "#2d2459", muted: "#7a72a3", accent: "#7b5cff", onAccent: "#ffffff", gold: "#ffd24d", line: "#e9e4fb", card: "#ffffff" },
  { id: "gau-bong", skin: "playful", name: "Gấu Bông", cat: "thoinoi", style: "Em bé", orn: "cloud", isNew: true, tone: "Hồng", layout: "arch", decor: "border", effect: "hearts", opening: "envelope", album: "polaroid", scene: "party",
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#fff1f3,#ffe3e8)", coverInk: "#7a4452", paper: "#fff9fa", ink: "#6d4350", muted: "#a5838d", accent: "#f08aa0", onAccent: "#ffffff", gold: "#f6c36b", line: "#f7e2e7", card: "#ffffff" },
  { id: "dai-cat", legacy: true, name: "Đại Cát", cat: "khaitruong", style: "Đỏ vàng", orn: "ribbon", isNew: true, tone: "Đỏ", layout: "frame", decor: "gold", texture: "silk", effect: "confetti", opening: "curtain", album: "grid", scene: "party",
    disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 80% at 50% 0%,#d42a1f,#8f0d0d)", coverInk: "#ffe39a", paper: "#fff9ee", ink: "#6e1212", muted: "#946b5a", accent: "#c81e1e", onAccent: "#fff4d6", gold: "#f2c14e", line: "#f1dfbf", card: "#ffffff" },
  { id: "la-xanh", legacy: true, name: "Lá Xanh", cat: "cuoi", style: "Sân vườn", orn: "leaf", isNew: true, tone: "Xanh lá", layout: "folded", decor: "leaves", texture: "linen", effect: "petals", opening: "envelope", album: "slider", scene: "garden",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(160deg,#5d7d5a,#3e5a40)", coverInk: "#f4f1e6", paper: "#f7f8f2", ink: "#2f4430", muted: "#6f806c", accent: "#5b8456", onAccent: "#ffffff", gold: "#9bb37e", line: "#dfe6d6", card: "#fdfdf9" },
  { id: "thu-tay", legacy: true, name: "Thư Tay", cat: "cuoi", style: "Vintage", orn: "ring", isNew: true, tone: "Hồng", layout: "envelope", decor: "none", texture: "kraft", effect: "hearts", opening: "none", album: "polaroid", scene: "bloom",
    disp: "'Playfair Display'", script: "'Dancing Script'", body: "'Lora'",
    cover: "linear-gradient(180deg,#f6e6e0,#ecd2c8)", coverInk: "#5e2f33", paper: "#fbf5f1", ink: "#57302f", muted: "#977670", accent: "#b85c66", onAccent: "#ffffff", gold: "#c98d6b", line: "#ecdcd4", card: "#fffaf7" },
  { id: "xuan-an-khang", skin: "lacquer", photos: ["/mau/sukien/19.jpg", "/mau/sukien/28.jpg", "/mau/sukien/27.jpg", "/mau/sukien/25.jpg", "/mau/sukien/21.jpg"], name: "Xuân An Khang", cat: "sukien", style: "Tết · mùa xuân", orn: "blossom", isNew: true, tone: "Đỏ", layout: "envelope", decor: "gold", texture: "silk", effect: "blossom", opening: "curtain", album: "grid", scene: "spring",
    disp: "'Playfair Display'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 80% at 50% 0%,#d3261e,#8e0f10)", coverInk: "#ffe3a0", paper: "#fff8ec", ink: "#6c1712", muted: "#946a56", accent: "#c8201c", onAccent: "#fff3d2", gold: "#f3bf3f", line: "#f1ddb9", card: "#ffffff" },
  /* ===== Bộ mẫu cưới 12/2026: tranh minh họa cô dâu chú rể, cổng hoa, polaroid, con tem, phim ===== */
  { id: "hy-su", skin: "lacquer", name: "Hỷ Sự", cat: "cuoi", style: "Truyền thống", orn: "hy", isNew: true, tone: "Đỏ", layout: "round", decor: "gold", texture: "silk", effect: "petals", opening: "curtain", album: "grid", scene: "hy",
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "radial-gradient(120% 80% at 50% 0%,#c41f2e,#7a0b16)", coverInk: "#fbe0a6", paper: "#fff8f0", ink: "#5f1218", muted: "#93685a", accent: "#b5162a", onAccent: "#fff1d6", gold: "#e8bf6a", line: "#f0d9c2", card: "#fffcf6" },
  { id: "tem-thu", legacy: true, name: "Tem Thư", cat: "cuoi", style: "Vintage", orn: "ring", isNew: true, tone: "Be", layout: "stamp", texture: "kraft", effect: "none", opening: "envelope", album: "polaroid", scene: "couple",
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "linear-gradient(180deg,#efe3cf,#e2d0b2)", coverInk: "#4a3526", paper: "#f6eee1", ink: "#4a3526", muted: "#8a735c", accent: "#9a4a3a", onAccent: "#fbf3e6", gold: "#b38a55", line: "#e4d5bd", card: "#fbf6ec" },
  { id: "ky-niem", legacy: true, name: "Kỷ Niệm", cat: "cuoi", style: "Polaroid", orn: "blossom", isNew: true, tone: "Hồng", layout: "polaroid", texture: "linen", effect: "petals", opening: "envelope", album: "polaroid", scene: "couple",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#f7ece8,#efdcd6)", coverInk: "#5b3a3a", paper: "#fcf7f4", ink: "#553838", muted: "#9a7d78", accent: "#c07a80", onAccent: "#ffffff", gold: "#d7a98a", line: "#f0e2dd", card: "#ffffff" },
  { id: "xo-thom", legacy: true, name: "Xô Thơm", cat: "cuoi", style: "Sân vườn", orn: "leaf", isNew: true, tone: "Xanh lá", layout: "arch", decor: "leaves", texture: "watercolor", effect: "petals", opening: "envelope", album: "slider", scene: "arch",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#eef1e8,#dfe6d6)", coverInk: "#38493a", paper: "#f7f8f3", ink: "#34463a", muted: "#75856f", accent: "#7d9a72", onAccent: "#ffffff", gold: "#a9b98f", line: "#e1e8da", card: "#fcfdf9" },
  { id: "may-biec", legacy: true, name: "Mây Biếc", cat: "cuoi", style: "Thanh lịch", orn: "ring", isNew: true, tone: "Xanh dương", layout: "arch", decor: "floral", effect: "sparkle", opening: "envelope", album: "slider", scene: "doves",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#e9f0f6,#d3e0ec)", coverInk: "#2f4a63", paper: "#f6f9fc", ink: "#2d465d", muted: "#6f8397", accent: "#6f93b4", onAccent: "#ffffff", gold: "#b9cde0", line: "#dde7f0", card: "#ffffff" },
  { id: "dat-nung", legacy: true, name: "Đất Nung", cat: "cuoi", style: "Boho giấy kraft", orn: "leaf", isNew: true, tone: "Vàng cam", layout: "split", texture: "kraft", effect: "petals", opening: "envelope", album: "grid", scene: "sunset",
    disp: "'Playfair Display'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#f6e7d8,#ecd2bb)", coverInk: "#5a2f1d", paper: "#fbf3ea", ink: "#55301f", muted: "#97735f", accent: "#c0643c", onAccent: "#fff7ef", gold: "#e4a55c", line: "#efdcc9", card: "#fffaf4" },
  { id: "thuoc-phim", legacy: true, name: "Thước Phim", cat: "cuoi", style: "Hiện đại", orn: "monogram", isNew: true, tone: "Đen trắng", layout: "editorial", effect: "none", opening: "envelope", album: "slider", scene: "film",
    disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "#f3f1ed", coverInk: "#111111", paper: "#ffffff", ink: "#151515", muted: "#6b6b6b", accent: "#111111", onAccent: "#ffffff", gold: "#f39a2e", line: "#e5e2dc", card: "#f8f7f4" },
  { id: "sam-panh", legacy: true, name: "Sâm Panh", cat: "cuoi", style: "Sang trọng", orn: "deco", isNew: true, tone: "Be", layout: "frame", decor: "gold", texture: "foil", effect: "sparkle", opening: "curtain", album: "grid", scene: "rings",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 90% at 50% 0%,#fbf4e6,#efe0c4)", coverInk: "#5b4524", paper: "#fdf9f1", ink: "#4d3b22", muted: "#8e7b5e", accent: "#a88446", onAccent: "#ffffff", gold: "#c9a35c", line: "#eee2cb", card: "#fffdf8" },
  { id: "vang-do", legacy: true, name: "Vang Đỏ", cat: "cuoi", style: "Mùa thu", orn: "blossom", isNew: true, tone: "Đỏ", layout: "round", decor: "floral", effect: "petals", opening: "envelope", album: "polaroid", scene: "couple",
    disp: "'Playfair Display'", script: "'Great Vibes'", body: "'Lora'",
    cover: "linear-gradient(180deg,#f8ece9,#efd6d2)", coverInk: "#5c1a26", paper: "#fdf6f4", ink: "#4f1a24", muted: "#93676c", accent: "#7d1f33", onAccent: "#fff3f0", gold: "#c98a6b", line: "#f0dcd8", card: "#ffffff" },
  { id: "oai-huong", legacy: true, name: "Oải Hương", cat: "cuoi", style: "Hoa màu nước", orn: "blossom", isNew: true, tone: "Tím", layout: "folded", decor: "floral", texture: "watercolor", effect: "blossom", opening: "envelope", album: "slider", scene: "bloom",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(160deg,#8e7cb8,#6c5a99)", coverInk: "#f6f1ff", paper: "#faf8fd", ink: "#3f3558", muted: "#857c9b", accent: "#8a74bf", onAccent: "#ffffff", gold: "#c6b6e6", line: "#e9e3f3", card: "#fdfcff" },
  /* ===== Bộ mẫu 12/2026 cho sinh nhật, thôi nôi, khai trương, tân gia, sự kiện ===== */
  { id: "banh-kem", skin: "playful", name: "Bánh Kem", cat: "sinhnhat", style: "Vui nhộn", orn: "cake", isNew: true, tone: "Hồng", layout: "arch", effect: "confetti", opening: "envelope", album: "polaroid", scene: "cake",
    disp: "'Baloo 2'", script: "'Baloo 2'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#fff0f4,#ffe0ea)", coverInk: "#6a2b45", paper: "#fff8fa", ink: "#5f2a42", muted: "#9b7186", accent: "#ef5d8c", onAccent: "#ffffff", gold: "#ffc95e", line: "#f8dfe8", card: "#ffffff" },
  { id: "dem-neon", legacy: true, name: "Đêm Neon", cat: "sinhnhat", style: "Tiệc đêm", orn: "star", isNew: true, tone: "Tím", layout: "round", effect: "sparkle", opening: "curtain", album: "slider", scene: "gala",
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 80% at 50% 0%,#2b1748,#0e0a1a)", coverInk: "#f6e9ff", paper: "#120e1d", ink: "#f1e8ff", muted: "#a99cc0", accent: "#ff4fb3", onAccent: "#ffffff", gold: "#5ee7ff", line: "#2c2342", card: "#1a1528" },
  { id: "tuoi-moi", legacy: true, name: "Tuổi Mới", cat: "sinhnhat", style: "Tối giản", orn: "monogram", isNew: true, tone: "Trắng", layout: "minimal", texture: "linen", effect: "confetti", opening: "envelope", album: "grid", scene: "plain",
    disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "#fbfaf7", coverInk: "#1f1d1a", paper: "#fbfaf7", ink: "#1f1d1a", muted: "#7f786f", accent: "#e0573b", onAccent: "#ffffff", gold: "#e0b04a", line: "#e9e4dc", card: "#ffffff" },
  { id: "gau-nau", legacy: true, name: "Gấu Nâu", cat: "thoinoi", style: "Em bé", orn: "cloud", isNew: true, tone: "Be", layout: "round", decor: "border", effect: "hearts", opening: "envelope", album: "polaroid", scene: "baby",
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#fbf1e4,#f2e0c8)", coverInk: "#5a3d27", paper: "#fdf8f1", ink: "#56402c", muted: "#977c64", accent: "#d98c5f", onAccent: "#ffffff", gold: "#e8b86a", line: "#f0e2cf", card: "#ffffff" },
  { id: "be-trai", legacy: true, name: "Bé Trai", cat: "thoinoi", style: "Em bé", orn: "star", isNew: true, tone: "Xanh dương", layout: "arch", effect: "snow", opening: "envelope", album: "slider", scene: "baby",
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#e8f3fd,#d2e6f8)", coverInk: "#24476b", paper: "#f6faff", ink: "#26476a", muted: "#6c88a6", accent: "#4e8ed1", onAccent: "#ffffff", gold: "#f5c451", line: "#dbe8f5", card: "#ffffff" },
  { id: "be-gai", legacy: true, name: "Bé Gái", cat: "thoinoi", style: "Em bé", orn: "blossom", isNew: true, tone: "Hồng", layout: "polaroid", effect: "blossom", opening: "envelope", album: "polaroid", scene: "baby",
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#fff2f5,#fde0e8)", coverInk: "#7a3b52", paper: "#fff9fb", ink: "#6c3a4f", muted: "#a5808e", accent: "#ec7f9f", onAccent: "#ffffff", gold: "#f7c26b", line: "#f8e1e8", card: "#ffffff" },
  { id: "khai-ma", legacy: true, name: "Khai Mã", cat: "khaitruong", style: "Hiện đại", orn: "ribbon", isNew: true, tone: "Xanh lá", layout: "split", effect: "confetti", opening: "curtain", album: "grid", scene: "shop",
    disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#f2f7f1,#e1ede0)", coverInk: "#1f3b2b", paper: "#f7faf6", ink: "#1f3b2b", muted: "#6a7f70", accent: "#2f7d55", onAccent: "#ffffff", gold: "#e3b23c", line: "#dfe9e0", card: "#ffffff" },
  { id: "tan-thinh", legacy: true, name: "Tấn Thịnh", cat: "khaitruong", style: "Đỏ vàng", orn: "ribbon", isNew: true, tone: "Đỏ", layout: "arch", decor: "gold", effect: "confetti", opening: "curtain", album: "grid", scene: "shop",
    disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 80% at 50% 0%,#cf2a22,#8a0f0f)", coverInk: "#ffe3a0", paper: "#fff9ef", ink: "#6c1414", muted: "#946b5b", accent: "#c41e1e", onAccent: "#fff5da", gold: "#f3c04f", line: "#f1dfc0", card: "#ffffff" },
  { id: "khai-hoan", legacy: true, name: "Khai Hoàn", cat: "khaitruong", style: "Sang trọng", orn: "deco", isNew: true, tone: "Đen vàng", layout: "frame", decor: "gold", texture: "foil", effect: "sparkle", opening: "curtain", album: "grid", scene: "gala",
    disp: "'Cormorant Garamond'", script: "'Cormorant Garamond'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 80% at 50% 0%,#23201b,#0b0a08)", coverInk: "#ecd39c", paper: "#11100e", ink: "#efe4cc", muted: "#a39780", accent: "#d9b56b", onAccent: "#11100e", gold: "#d9b56b", line: "#2e2a23", card: "#181614" },
  { id: "to-am", legacy: true, name: "Tổ Ấm", cat: "tangia", style: "Ấm cúng", orn: "house", isNew: true, tone: "Vàng cam", layout: "arch", texture: "kraft", effect: "petals", opening: "envelope", album: "polaroid", scene: "home",
    disp: "'Lora'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#fdf1e2,#f5dcc0)", coverInk: "#5b3520", paper: "#fdf8f1", ink: "#56351f", muted: "#977661", accent: "#cf6b3a", onAccent: "#ffffff", gold: "#e8a948", line: "#f0e0cd", card: "#fffbf6" },
  { id: "can-ho", legacy: true, name: "Căn Hộ", cat: "tangia", style: "Tối giản", orn: "house", isNew: true, tone: "Xanh dương", layout: "split", effect: "none", opening: "envelope", album: "slider", scene: "home",
    disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#f2f6fa,#e2ebf3)", coverInk: "#22344a", paper: "#f8fafc", ink: "#22344a", muted: "#6b7d90", accent: "#3f6c99", onAccent: "#ffffff", gold: "#e0a64f", line: "#e1e8ef", card: "#ffffff" },
  { id: "vuon-nha", legacy: true, name: "Vườn Nhà", cat: "tangia", style: "Sân vườn", orn: "leaf", isNew: true, tone: "Xanh lá", layout: "round", decor: "leaves", effect: "petals", opening: "envelope", album: "grid", scene: "home",
    disp: "'Lora'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(180deg,#eef3e8,#dde8d4)", coverInk: "#2f4a34", paper: "#f6f8f2", ink: "#2f4a34", muted: "#6c7d6c", accent: "#5f8a5c", onAccent: "#ffffff", gold: "#d9a74a", line: "#dbe3d2", card: "#fbfcf8" },
  { id: "da-tiec", legacy: true, name: "Dạ Tiệc", cat: "sukien", style: "Sang trọng", orn: "star", isNew: true, tone: "Đen vàng", layout: "round", decor: "gold", effect: "sparkle", opening: "curtain", album: "slider", scene: "gala",
    disp: "'Cormorant Garamond'", script: "'Great Vibes'", body: "'Be Vietnam Pro'",
    cover: "radial-gradient(120% 80% at 50% 0%,#1b1626,#09070d)", coverInk: "#ecd39c", paper: "#110e16", ink: "#efe6d6", muted: "#a49b8b", accent: "#d6b06a", onAccent: "#110e16", gold: "#d6b06a", line: "#2b2533", card: "#18141f" },
  { id: "hoi-nghi", legacy: true, name: "Hội Nghị", cat: "sukien", style: "Doanh nghiệp", orn: "monogram", isNew: true, tone: "Xanh dương", layout: "editorial", effect: "none", opening: "none", album: "grid", scene: "plain",
    disp: "'Playfair Display'", script: "'Playfair Display'", body: "'Be Vietnam Pro'",
    cover: "#f4f7fb", coverInk: "#10233d", paper: "#ffffff", ink: "#10233d", muted: "#64748b", accent: "#1d5fbf", onAccent: "#ffffff", gold: "#1d5fbf", line: "#e2e8f0", card: "#f8fafc" },
  { id: "tat-nien", legacy: true, name: "Tất Niên", cat: "sukien", style: "Tiệc đêm", orn: "star", isNew: true, tone: "Tím", layout: "stamp", effect: "confetti", opening: "envelope", album: "polaroid", scene: "gala",
    disp: "'Baloo 2'", script: "'Dancing Script'", body: "'Be Vietnam Pro'",
    cover: "linear-gradient(160deg,#3a2a6e,#1c1440)", coverInk: "#fff3d6", paper: "#faf8ff", ink: "#2d2459", muted: "#7a72a3", accent: "#7b5cff", onAccent: "#ffffff", gold: "#ffd24d", line: "#e9e4fb", card: "#ffffff" },
];
export const TPLMAP = Object.fromEntries(TEMPLATES.map((t) => [t.id, t])) as Record<string, Template>;
// Mã mẫu trùng nhau thì mẫu sau đè mẫu trước (khó phát hiện): báo ngay khi chạy dev / build.
if (process.env.NODE_ENV !== "production" && Object.keys(TPLMAP).length !== TEMPLATES.length) {
  const seen = new Set<string>();
  TEMPLATES.forEach((t) => { if (seen.has(t.id)) console.error(`[catalog] Trùng mã mẫu: "${t.id}"`); seen.add(t.id); });
}
export const getTemplate = (id: string) => TPLMAP[id] || TEMPLATES[0];

export const BANKS: [string, string][] = [
  ["970436", "Vietcombank"], ["970407", "Techcombank"], ["970422", "MB Bank"], ["970418", "BIDV"], ["970415", "VietinBank"],
  ["970405", "Agribank"], ["970416", "ACB"], ["970432", "VPBank"], ["970423", "TPBank"], ["970403", "Sacombank"],
  ["970437", "HDBank"], ["970441", "VIB"], ["970443", "SHB"], ["970448", "OCB"], ["970454", "Viet Capital Bank"],
  ["970426", "MSB"], ["970431", "Eximbank"], ["970440", "SeABank"], ["970449", "LPBank"], ["970409", "Bac A Bank"],
  // Các ngân hàng khác hỗ trợ chuyển khoản VietQR (danh sách NAPAS từ api.vietqr.io), xếp theo tên:
  ["970425", "ABBANK"], ["970438", "BaoVietBank"], ["546034", "CAKE"], ["970444", "CBBank"], ["422589", "CIMB"],
  ["970446", "COOPBANK"], ["970434", "IndovinaBank"], ["668888", "KBank"], ["970452", "KienLongBank"], ["970463", "KookminHCM"],
  ["970462", "KookminHN"], ["970414", "MBV"], ["971025", "MoMo"], ["971032", "MVAS"], ["970428", "NamABank"],
  ["970419", "NCB"], ["970430", "PGBank"], ["970412", "PVcomBank"], ["971133", "PVcomBank Pay"], ["970400", "SaigonBank"],
  ["970429", "SCB"], ["970424", "ShinhanBank"], ["963388", "Timo"], ["546035", "Ubank"], ["970427", "VietABank"],
  ["970433", "VietBank"], ["970457", "Woori"], ["971101", "ZaloPay"],
];
export const BANKMAP = Object.fromEntries(BANKS) as Record<string, string>;

export const MUSIC_LIST: [string, string][] = [
  ["nhe-nhang", "Hộp nhạc nhẹ nhàng"],
  ["vui-tuoi", "Vui tươi"],
  ["trang-trong", "Trang trọng"],
];

const ev = (title: string, date: string, time: string, venue: string, address: string): EventItem => ({ title, date, time, venue, address, mapUrl: "" });
const emptyFam = (label: string) => ({ label, father: "", mother: "", address: "" });

type Sample = Partial<InvitationContent>;
const SAMPLES: Record<CategoryId, Sample> = {
  cuoi: {
    name1: "Minh Khôi", name2: "Thu An",
    families: {
      a: { label: "Nhà trai", father: "Ông Trần Văn Hải", mother: "Bà Lê Thị Hoa", address: "Q. Bình Thạnh, TP. Hồ Chí Minh" },
      b: { label: "Nhà gái", father: "Ông Nguyễn Quốc Bảo", mother: "Bà Phạm Thị Lan", address: "TP. Biên Hòa, Đồng Nai" },
    },
    events: [
      ev("Lễ Thành Hôn", "2027-01-10", "09:00", "Tư gia nhà trai", "Q. Bình Thạnh, TP. Hồ Chí Minh"),
      ev("Tiệc Cưới", "2027-01-10", "18:00", "Nhà hàng tiệc cưới (ví dụ) · Sảnh Ngọc Lan", "Quận 3, TP. Hồ Chí Minh"),
    ],
    story: [
      { date: "2021", title: "Lần đầu gặp nhau", text: "Một buổi chiều mưa ở thư viện trường, hai người cùng chọn một cuốn sách." },
      { date: "2023", title: "Chuyến đi Đà Lạt", text: "Lần đầu đi xa cùng nhau, và lời hứa sẽ còn nhiều chuyến đi nữa." },
      { date: "2026", title: "Lời cầu hôn", text: "Bên bờ biển Phú Quốc, cô ấy đã gật đầu." },
    ],
    banks: [
      { label: "Mừng cưới chú rể", bin: "970436", account: "0123456789", holder: "TRAN MINH KHOI" },
      { label: "Mừng cưới cô dâu", bin: "970407", account: "1903123456789", holder: "NGUYEN THU AN" },
    ],
    dressCode: "Tông màu pastel hoặc trắng kem",
  },
  sinhnhat: { name1: "Bảo Ngọc", subtitle: "tròn 25 tuổi", events: [ev("Tiệc sinh nhật", "2026-12-19", "19:00", "Quán nướng sân thượng (ví dụ)", "Quận 1, TP. Hồ Chí Minh")], banks: [{ label: "Gửi quà", bin: "970422", account: "0987654321", holder: "LE BAO NGOC" }], dressCode: "Mặc gì cũng được, miễn là vui!" },
  thoinoi: { name1: "Bé Su Su", subtitle: "Nguyễn Gia Hân · tròn 1 tuổi", events: [ev("Tiệc thôi nôi", "2027-01-16", "10:30", "Nhà hàng gia đình (ví dụ)", "TP. Thủ Đức, TP. Hồ Chí Minh")], banks: [{ label: "Mừng bé", bin: "970418", account: "3141592653", holder: "NGUYEN VAN NAM" }] },
  khaitruong: { name1: "Tiệm Bánh Mộc Lan", subtitle: "Bánh mì & cà phê buổi sáng", events: [ev("Lễ khai trương", "2026-12-28", "08:00", "Tiệm Bánh Mộc Lan (ví dụ)", "Quận 10, TP. Hồ Chí Minh")] },
  tangia: { name1: "Gia đình anh Phúc & chị Vy", events: [ev("Tiệc tân gia", "2026-12-27", "17:30", "Nhà mới", "Căn hộ ví dụ, TP. Thủ Đức")] },
  sukien: { name1: "Year End Party 2026", subtitle: "Đêm tri ân đội ngũ", events: [ev("Gala tất niên", "2027-01-22", "18:30", "Khách sạn (ví dụ) · Sảnh lớn", "Quận 1, TP. Hồ Chí Minh")], dressCode: "Dạ hội · Đen & vàng" },
};

/* ----- Tên mẫu đa dạng: mỗi mẫu thiệp lấy một cặp tên khác nhau (cố định theo mã mẫu) ----- */
type Couple = { groom: [string, string]; bride: [string, string]; gp: [string, string]; bp: [string, string]; ga: string; ba: string };
// [họ tên đệm, tên gọi]; gp/bp: [bố, mẹ] nhà trai / nhà gái; ga/ba: địa chỉ hai nhà.
const COUPLES: Couple[] = [
  { groom: ["Trần", "Minh Khôi"], bride: ["Nguyễn", "Thu An"], gp: ["Trần Văn Hải", "Lê Thị Hoa"], bp: ["Nguyễn Quốc Bảo", "Phạm Thị Lan"], ga: "Q. Bình Thạnh, TP. Hồ Chí Minh", ba: "TP. Biên Hòa, Đồng Nai" },
  { groom: ["Lê", "Hoàng Nam"], bride: ["Phạm", "Ngọc Linh"], gp: ["Lê Văn Thành", "Nguyễn Thị Mai"], bp: ["Phạm Minh Đức", "Trần Thị Hằng"], ga: "Q. Cầu Giấy, Hà Nội", ba: "Q. Long Biên, Hà Nội" },
  { groom: ["Nguyễn", "Đức Anh"], bride: ["Võ", "Thảo Vy"], gp: ["Nguyễn Văn Tâm", "Đỗ Thị Thu"], bp: ["Võ Thành Long", "Huỳnh Thị Ngọc"], ga: "Q. Hải Châu, Đà Nẵng", ba: "TP. Hội An, Quảng Nam" },
  { groom: ["Phạm", "Quang Huy"], bride: ["Đặng", "Khánh Linh"], gp: ["Phạm Văn Lợi", "Bùi Thị Nga"], bp: ["Đặng Quốc Hưng", "Lý Thị Hồng"], ga: "TP. Thủ Đức, TP. Hồ Chí Minh", ba: "Q. 7, TP. Hồ Chí Minh" },
  { groom: ["Hoàng", "Gia Bảo"], bride: ["Trịnh", "Mai Anh"], gp: ["Hoàng Văn Phú", "Ngô Thị Bích"], bp: ["Trịnh Đình Khoa", "Vũ Thị Yến"], ga: "TP. Hải Phòng", ba: "TP. Hạ Long, Quảng Ninh" },
  { groom: ["Vũ", "Tuấn Kiệt"], bride: ["Lý", "Bảo Châu"], gp: ["Vũ Văn Sơn", "Trần Thị Lý"], bp: ["Lý Minh Tân", "Châu Thị Diễm"], ga: "TP. Cần Thơ", ba: "TP. Long Xuyên, An Giang" },
  { groom: ["Đỗ", "Thành Đạt"], bride: ["Bùi", "Phương Thảo"], gp: ["Đỗ Văn Quý", "Phan Thị Hạnh"], bp: ["Bùi Xuân Trường", "Đinh Thị Loan"], ga: "TP. Nam Định", ba: "TP. Ninh Bình" },
  { groom: ["Huỳnh", "Nhật Minh"], bride: ["Trương", "Gia Hân"], gp: ["Huỳnh Văn Lộc", "Lâm Thị Kim"], bp: ["Trương Quốc Việt", "Tạ Thị Xuân"], ga: "TP. Nha Trang, Khánh Hòa", ba: "TP. Tuy Hòa, Phú Yên" },
  { groom: ["Bùi", "Anh Tuấn"], bride: ["Ngô", "Thanh Hương"], gp: ["Bùi Văn Hòa", "Lương Thị Mến"], bp: ["Ngô Đức Thắng", "Đào Thị Tuyết"], ga: "TP. Vinh, Nghệ An", ba: "TP. Hà Tĩnh" },
  { groom: ["Đặng", "Hải Đăng"], bride: ["Lâm", "Tú Anh"], gp: ["Đặng Văn Minh", "Hồ Thị Sen"], bp: ["Lâm Chí Thanh", "Quách Thị Lệ"], ga: "Q. 3, TP. Hồ Chí Minh", ba: "Q. 10, TP. Hồ Chí Minh" },
  { groom: ["Phan", "Trung Hiếu"], bride: ["Hồ", "Diệu Linh"], gp: ["Phan Văn Dũng", "Mai Thị Hương"], bp: ["Hồ Sỹ Tùng", "Kiều Thị Thanh"], ga: "TP. Huế", ba: "TP. Đông Hà, Quảng Trị" },
  { groom: ["Ngô", "Bảo Long"], bride: ["Dương", "Quỳnh Như"], gp: ["Ngô Văn Kiên", "Tô Thị Nhung"], bp: ["Dương Minh Phát", "Lại Thị Thu"], ga: "TP. Biên Hòa, Đồng Nai", ba: "TP. Thủ Dầu Một, Bình Dương" },
  { groom: ["Trương", "Văn Khoa"], bride: ["Mai", "Hồng Nhung"], gp: ["Trương Văn Bình", "Hà Thị Liên"], bp: ["Mai Xuân Hùng", "Cao Thị Duyên"], ga: "TP. Thanh Hóa", ba: "TP. Sầm Sơn, Thanh Hóa" },
  { groom: ["Lý", "Thiên Phúc"], bride: ["Tô", "Ngọc Hà"], gp: ["Lý Văn Cường", "Thái Thị Hoa"], bp: ["Tô Quang Định", "Âu Thị Ngân"], ga: "TP. Đà Lạt, Lâm Đồng", ba: "TP. Bảo Lộc, Lâm Đồng" },
  { groom: ["Đinh", "Công Thành"], bride: ["Lương", "Minh Thư"], gp: ["Đinh Văn Hưng", "Vương Thị Thanh"], bp: ["Lương Văn Tài", "Nghiêm Thị Hoà"], ga: "TP. Bắc Ninh", ba: "TP. Từ Sơn, Bắc Ninh" },
  { groom: ["Võ", "Hữu Phước"], bride: ["Châu", "Kim Ngân"], gp: ["Võ Văn Thắng", "Lê Thị Út"], bp: ["Châu Minh Tài", "Trần Thị Bé"], ga: "TP. Mỹ Tho, Tiền Giang", ba: "TP. Bến Tre" },
  { groom: ["Cao", "Đình Nguyên"], bride: ["Hà", "Thu Trang"], gp: ["Cao Văn Thịnh", "Đoàn Thị Hiền"], bp: ["Hà Mạnh Cường", "Phí Thị Lan"], ga: "TP. Thái Nguyên", ba: "TP. Việt Trì, Phú Thọ" },
  { groom: ["Tạ", "Duy Khánh"], bride: ["Kiều", "Anh Thư"], gp: ["Tạ Văn Nghĩa", "Vi Thị Hạnh"], bp: ["Kiều Văn Lâm", "Ninh Thị Hoa"], ga: "Q. Hoàng Mai, Hà Nội", ba: "Q. Thanh Xuân, Hà Nội" },
];
const BIRTHDAYS: [string, string, string][] = [
  ["Bảo Ngọc", "tròn 25 tuổi", "LE BAO NGOC"], ["Minh Châu", "tròn 18 tuổi", "TRAN MINH CHAU"], ["Hoàng Long", "tròn 30 tuổi", "NGUYEN HOANG LONG"],
  ["Khánh Vy", "tròn 22 tuổi", "PHAM KHANH VY"], ["Tuấn Anh", "tròn 40 tuổi", "VU TUAN ANH"], ["Thanh Trúc", "tròn 20 tuổi", "DO THANH TRUC"],
];
const BABIES: [string, string][] = [
  ["Bé Su Su", "Nguyễn Gia Hân · tròn 1 tuổi"], ["Bé Bông", "Trần Ngọc Diệp · tròn 1 tuổi"], ["Bé Tôm", "Lê Minh Quân · tròn 1 tuổi"],
  ["Bé Mít", "Phạm Bảo Anh · tròn 1 tuổi"], ["Bé Cốm", "Vũ Đức Minh · tròn 1 tuổi"], ["Bé Kem", "Đỗ An Nhiên · tròn 1 tuổi"],
];
/** Chia tên lần lượt theo thứ tự mẫu trong cùng loại thiệp: mẫu đứng cạnh nhau luôn khác tên, mỗi mẫu luôn cố định một bộ tên. */
const pick = (id: string, n: number) => {
  const t = TEMPLATES.find((x) => x.id === id);
  const i = t ? TEMPLATES.filter((x) => x.cat === t.cat).indexOf(t) : 0;
  return Math.max(0, i) % n;
};
const upNoMark = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toUpperCase();

function variedSample(t: Template): Sample {
  if (t.cat === "cuoi") {
    const c = COUPLES[pick(t.id, COUPLES.length)];
    return {
      name1: c.groom[1], name2: c.bride[1],
      families: {
        a: { label: "Nhà trai", father: `Ông ${c.gp[0]}`, mother: `Bà ${c.gp[1]}`, address: c.ga },
        b: { label: "Nhà gái", father: `Ông ${c.bp[0]}`, mother: `Bà ${c.bp[1]}`, address: c.ba },
      },
      banks: [
        { label: "Mừng cưới chú rể", bin: "970436", account: "0123456789", holder: upNoMark(`${c.groom[0]} ${c.groom[1]}`) },
        { label: "Mừng cưới cô dâu", bin: "970407", account: "1903123456789", holder: upNoMark(`${c.bride[0]} ${c.bride[1]}`) },
      ],
    };
  }
  if (t.cat === "sinhnhat") {
    const [n, sub, holder] = BIRTHDAYS[pick(t.id, BIRTHDAYS.length)];
    return { name1: n, subtitle: sub, banks: [{ label: "Gửi quà", bin: "970422", account: "0987654321", holder }] };
  }
  if (t.cat === "thoinoi") {
    const [n, sub] = BABIES[pick(t.id, BABIES.length)];
    return { name1: n, subtitle: sub };
  }
  return {};
}

/** Nội dung mẫu riêng cho một số mẫu (ghi đè nội dung mẫu theo loại thiệp). */
const TEMPLATE_SAMPLES: Record<string, Sample> = {
  "tot-nghiep": { name1: "Nguyễn Minh Anh", subtitle: "Cử nhân Kinh tế · Khoá 2023–2027", events: [ev("Lễ tốt nghiệp", "2027-06-20", "08:00", "Hội trường A (ví dụ)", "Quận Đống Đa, Hà Nội")],
    message: "Sau bốn năm đại học, mình sắp nhận tấm bằng đầu tiên. Rất mong bạn đến chung vui và chụp cùng mình vài tấm ảnh kỷ niệm.", closing: "Cảm ơn vì đã đồng hành cùng mình." },
  "thanh-xuan": { name1: "Trần Thảo Vy", subtitle: "Tốt nghiệp THPT · Niên khoá 2024–2027", events: [ev("Lễ trưởng thành & tốt nghiệp", "2027-05-25", "15:00", "Sân trường (ví dụ)", "TP. Huế")],
    message: "Mười hai năm áo trắng sắp khép lại. Mời bạn đến chung vui ngày tốt nghiệp của mình." },
  "hop-lop": { name1: "Họp lớp 12A1", subtitle: "Khoá 2014–2017 · 10 năm gặp lại", events: [ev("Họp lớp & tiệc tối", "2027-01-30", "18:00", "Nhà hàng (ví dụ)", "Quận 1, TP. Hồ Chí Minh")],
    message: "Mười năm rồi đấy! Cả lớp mình hẹn nhau một buổi tối để ôn lại chuyện cũ, xem ai đã thay đổi thế nào. Nhớ dẫn theo gia đình nhé.", closing: "Thiếu bạn là thiếu một mảnh thanh xuân." },
  "dem-trang-ram": { name1: "Đêm hội Trăng Rằm", subtitle: "Rước đèn · phá cỗ · múa lân", events: [ev("Vui Tết Trung thu", "2027-09-15", "18:30", "Sân khu dân cư (ví dụ)", "TP. Thủ Đức, TP. Hồ Chí Minh")],
    message: "Mời các bé và gia đình đến rước đèn, xem múa lân, phá cỗ và nhận quà Trung thu cùng cả khu phố." },
  "ruoc-den": { name1: "Trung thu cho bé", subtitle: "Công ty ABC (ví dụ) · Dành cho con em nhân viên", events: [ev("Tết Trung thu", "2027-09-14", "16:00", "Sảnh văn phòng (ví dụ)", "Quận 7, TP. Hồ Chí Minh")],
    message: "Công ty trân trọng mời các bé con em cán bộ nhân viên đến vui Tết Trung thu: làm đèn lồng, xem múa lân và nhận quà." },
  "hoi-thao": { name1: "Hội thảo Chuyển đổi số 2027", subtitle: "Ứng dụng AI cho doanh nghiệp vừa và nhỏ", events: [ev("Hội thảo & giao lưu", "2027-03-18", "08:30", "Trung tâm hội nghị (ví dụ) · Phòng B", "Quận 3, TP. Hồ Chí Minh")], dressCode: "Trang phục công sở",
    message: "Trân trọng kính mời quý vị đến tham dự hội thảo, cùng các diễn giả chia sẻ kinh nghiệm thực tế và giao lưu kết nối." },
  "ra-mat": { name1: "Ra mắt sản phẩm mới", subtitle: "Thương hiệu ABC (ví dụ) · Bộ sưu tập 2027", events: [ev("Sự kiện ra mắt", "2027-04-10", "19:00", "Nhà hát (ví dụ)", "Quận 1, TP. Hồ Chí Minh")],
    message: "Trân trọng kính mời quý vị đến dự đêm ra mắt, trải nghiệm sản phẩm đầu tiên và nhận quà tặng dành riêng cho khách mời." },
  "ky-niem-vang": { name1: "Kỷ niệm 10 năm thành lập", subtitle: "Công ty ABC (ví dụ) · 2017–2027", events: [ev("Lễ kỷ niệm & tiệc tối", "2027-05-08", "18:00", "Khách sạn (ví dụ) · Sảnh lớn", "Quận 1, TP. Hồ Chí Minh")], dressCode: "Dạ hội · Đen & vàng",
    message: "Mười năm qua là hành trình của cả đội ngũ và những người bạn đồng hành. Trân trọng kính mời quý vị đến chung vui trong đêm kỷ niệm." },
  "tri-an-kh": { name1: "Đêm tri ân khách hàng", subtitle: "Cảm ơn quý khách đã đồng hành năm 2027", events: [ev("Tiệc tri ân", "2027-12-18", "18:30", "Nhà hàng (ví dụ)", "Quận 7, TP. Hồ Chí Minh")],
    message: "Thay lời cảm ơn, chúng tôi trân trọng kính mời quý khách đến dự đêm tri ân: tiệc tối, văn nghệ và bốc thăm trúng thưởng." },
  "mung-tho": { name1: "Bà Nội Nguyễn Thị Lan", subtitle: "Mừng thượng thọ 80 tuổi", events: [ev("Tiệc mừng thọ", "2027-01-24", "11:00", "Nhà hàng gia đình (ví dụ)", "TP. Thủ Đức, TP. Hồ Chí Minh")],
    message: "Con cháu trân trọng kính mời họ hàng, bà con và bạn bè về chung vui mừng thọ bà, chúc bà luôn mạnh khoẻ, sống lâu trăm tuổi.", closing: "Sự hiện diện của quý vị là niềm vui lớn của cả gia đình." },
  "phuc-tho": { name1: "Ông Trần Văn Phúc", subtitle: "Mừng thọ 70 tuổi", events: [ev("Lễ mừng thọ", "2027-02-14", "10:30", "Tư gia (ví dụ)", "Huyện Củ Chi, TP. Hồ Chí Minh")],
    message: "Nhân dịp ông tròn 70 tuổi, con cháu kính mời quý vị đến dùng bữa cơm thân mật, cùng chúc ông phúc thọ an khang.", closing: "Kính chúc quý vị và gia đình luôn bình an." },
  "be-yeu": { name1: "Bé Na", subtitle: "tròn 5 tuổi", events: [ev("Tiệc sinh nhật bé Na", "2026-12-20", "16:00", "Khu vui chơi (ví dụ)", "Quận 7, TP. Hồ Chí Minh")], message: "Bé Na tròn 5 tuổi rồi! Mời các bạn nhỏ và bố mẹ đến chơi, ăn bánh và nhận quà nhé." },
  "day-thang": { name1: "Bé Bơ", subtitle: "Mừng bé đầy tháng", events: [ev("Tiệc đầy tháng", "2026-12-26", "11:00", "Tư gia (ví dụ)", "Quận Gò Vấp, TP. Hồ Chí Minh")],
    message: "Bé Bơ đã tròn một tháng tuổi. Bố mẹ xin mời ông bà, cô dì chú bác và bạn bè đến thăm bé, dùng bữa cơm mừng đầy tháng cùng gia đình." },
  "hoang-tu-nho": { name1: "Bé Bin", subtitle: "Trần Gia Bảo · tròn 1 tuổi" },
  "cong-chua": { name1: "Bé Mây", subtitle: "Lê Ngọc Khánh An · tròn 1 tuổi" },
  "tiem-hoa": { name1: "Tiệm Hoa Mây", subtitle: "Hoa tươi · bó hoa cưới · quà tặng", events: [ev("Lễ khai trương", "2026-12-28", "08:00", "Tiệm Hoa Mây (ví dụ)", "Quận 3, TP. Hồ Chí Minh")] },
  "ca-phe": { name1: "Mộc Cà Phê", subtitle: "Cà phê rang xay · bánh ngọt", events: [ev("Khai trương · giảm 50% ngày đầu", "2026-12-28", "07:00", "Mộc Cà Phê (ví dụ)", "TP. Thủ Đức, TP. Hồ Chí Minh")] },
  "cat-bang": { name1: "Chi nhánh mới", subtitle: "Công ty ABC (ví dụ) · Văn phòng Quận 7", events: [ev("Lễ cắt băng khai trương", "2027-01-08", "09:00", "Toà nhà văn phòng (ví dụ) · Tầng 5", "Quận 7, TP. Hồ Chí Minh")], dressCode: "Trang phục công sở" },
  "tham-my": { name1: "Lumi Spa & Salon", subtitle: "Chăm sóc da · làm tóc · thư giãn", events: [ev("Khai trương · trải nghiệm miễn phí", "2026-12-30", "09:00", "Lumi Spa (ví dụ)", "Quận 1, TP. Hồ Chí Minh")] },
  "phong-cach": { name1: "Linh Boutique", subtitle: "Thời trang thiết kế", events: [ev("Khai trương cửa hàng", "2026-12-29", "18:00", "Linh Boutique (ví dụ)", "Quận Hoàn Kiếm, Hà Nội")] },
  "ban-tiec": { name1: "Bếp Quê", subtitle: "Món Việt gia truyền", events: [ev("Tiệc khai trương nhà hàng", "2026-12-27", "17:30", "Nhà hàng Bếp Quê (ví dụ)", "Quận Bình Thạnh, TP. Hồ Chí Minh")] },
  "hoi-nghi": {
    name1: "Hội nghị Khách hàng 2027", subtitle: "Đồng hành · Bứt phá · Phát triển",
    events: [ev("Hội nghị & tiệc tri ân", "2027-03-12", "08:30", "Trung tâm hội nghị (ví dụ) · Hội trường A", "Quận 7, TP. Hồ Chí Minh")],
    dressCode: "Trang phục công sở",
  },
  "xuan-an-khang": {
    name1: "Tất Niên & Mừng Xuân 2027", subtitle: "Gia đình họ Nguyễn sum vầy đón Tết",
    events: [ev("Tiệc tất niên", "2027-02-04", "17:30", "Nhà thờ họ (ví dụ)", "Huyện Củ Chi, TP. Hồ Chí Minh")],
    dressCode: "Áo dài hoặc trang phục tông đỏ, vàng",
  },
};

export function defaultContent(templateId: string, sample = true): InvitationContent {
  const t = getTemplate(templateId);
  const c = CATMAP[t.cat];
  const s: Sample = sample ? JSON.parse(JSON.stringify({ ...SAMPLES[t.cat], ...variedSample(t), ...(TEMPLATE_SAMPLES[t.id] || {}) })) : {};
  return {
    name1: s.name1 || "",
    name2: s.name2 || "",
    subtitle: s.subtitle || "",
    message: s.message || c.msg,
    closing: s.closing || c.close,
    dressCode: s.dressCode || "",
    families: s.families || { a: emptyFam("Nhà trai"), b: emptyFam("Nhà gái") },
    events: s.events || [ev("", "", "", "", "")],
    story: s.story || [],
    banks: s.banks || [],
    photos: [],
    music: { kind: "builtin", builtin: c.music, url: "" },
    show: { envelope: true, calendar: true, countdown: true, story: true, album: true, rsvp: true, wishes: true, gift: (s.banks || []).length > 0 },
  };
}

/** Fill in fields missing from content saved by an older version. */
/** Chữ trên con dấu sáp: chữ cái đầu tên (hai người: "K&A"), hoặc chữ người dùng tự đặt. */
export function monogramOf(c: Pick<InvitationContent, "name1" | "name2"> & { monogram?: string }, cat: CategoryId): string {
  const own = (c.monogram || "").trim();
  if (own) return own.slice(0, 5);
  const words = (s: string) => s.trim().split(/\s+/).filter((w) => /\p{L}/u.test(w));
  const first = (w?: string) => (w ? [...w].find((ch) => /\p{L}/u.test(ch)) || "" : "").toLocaleUpperCase("vi");
  const last = (s: string) => first(words(s).at(-1));
  if (CATMAP[cat].two) return [last(c.name1), last(c.name2)].filter(Boolean).join("&");
  // Thiệp một người (sinh nhật, thôi nôi): chữ đầu của tên gọi; thiệp cửa hàng / sự kiện: chữ đầu hai từ đầu.
  if (cat === "sinhnhat" || cat === "thoinoi") return last(c.name1);
  return words(c.name1).slice(0, 2).map((w) => first(w)).join("");
}

export function normalizeContent(c: Partial<InvitationContent>, templateId: string): InvitationContent {
  const d = defaultContent(templateId, false);
  return {
    ...d,
    ...c,
    families: { a: { ...d.families.a, ...(c.families?.a || {}) }, b: { ...d.families.b, ...(c.families?.b || {}) } },
    music: { ...d.music, ...(c.music || {}) },
    show: { ...d.show, ...(c.show || {}) },
    events: c.events?.length ? c.events : d.events,
    story: c.story || [],
    banks: c.banks || [],
    photos: c.photos || [],
  };
}

/**
 * Ảnh minh hoạ cho một mẫu: lấy ảnh mẫu của loại thiệp, xoay vòng theo vị trí của mẫu để các mẫu cùng loại có ảnh bìa khác nhau.
 * Ảnh đầu tiên là ảnh bìa. Trả về [] khi quản trị chưa tải ảnh mẫu.
 */
export function samplePhotosFor(templateId: string, s: Pick<SiteSettings, "samplePhotos" | "templates">): string[] {
  const t = getTemplate(templateId);
  const own = (s.samplePhotos?.[t.cat] || []).filter(Boolean);
  // Quản trị chưa tải ảnh riêng thì dùng ảnh chọn riêng cho mẫu, rồi tới bộ ảnh Pexels có sẵn trong public/mau.
  const builtin = BUILTIN_PHOTOS[t.cat] || [];
  const mine = (t.photos || []).map(focusOf);
  const pool = own.length ? own : mine.length ? [...mine, ...builtin.filter((p) => !mine.includes(p))] : builtin;
  if (!own.length && t.photos?.length) {
    const cover = s.templates?.[t.id]?.cover;
    return cover && cover !== "none" ? [cover, ...pool.filter((p) => p !== cover)] : pool;
  }
  const cover = s.templates?.[t.id]?.cover;
  if (!pool.length) return cover && cover !== "none" ? [cover] : [];
  const i = TEMPLATES.filter((x) => x.cat === t.cat).findIndex((x) => x.id === t.id);
  const rotated = [...pool.slice(i % pool.length), ...pool.slice(0, i % pool.length)];
  return cover && cover !== "none" ? [cover, ...rotated.filter((p) => p !== cover)] : rotated;
}

/** Ảnh đại diện của mẫu trong thư viện ("" = dùng hình vẽ của mẫu). */
export function thumbPhotoFor(templateId: string, s: Pick<SiteSettings, "samplePhotos" | "templates" | "thumbPhotos">): string {
  const cover = s.templates?.[templateId]?.cover;
  if (cover === "none") return "";
  if (cover) return cover;
  return s.thumbPhotos === false ? "" : samplePhotosFor(templateId, s)[0] || "";
}
