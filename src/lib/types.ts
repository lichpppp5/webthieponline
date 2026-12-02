export type CategoryId = "cuoi" | "sinhnhat" | "thoinoi" | "khaitruong" | "tangia" | "sukien";

export interface EventItem {
  title: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm
  venue: string;
  address: string;
  mapUrl: string;
}

export interface Family {
  label: string;
  father: string;
  mother: string;
  address: string;
}

export interface BankAccount {
  label: string;
  bin: string;
  account: string;
  holder: string;
}

export interface StoryItem {
  date: string;
  title: string;
  text: string;
}

export interface SectionToggles {
  envelope: boolean;
  calendar: boolean;
  countdown: boolean;
  story: boolean;
  album: boolean;
  rsvp: boolean;
  wishes: boolean;
  gift: boolean;
  /** Nền ảnh mờ phía sau, các mục dạng thẻ kính trong suốt. Bỏ trống = theo kiểu trang của mẫu. */
  backdrop?: boolean;
}

export interface MusicSetting {
  /** builtin = giai điệu hộp nhạc; library = bài trong kho nhạc mẫu của quản trị (builtin giữ mã bài); upload = bài khách tự tải (gói trả phí). */
  kind: "builtin" | "library" | "upload" | "none";
  builtin: string;
  url: string;
}

/** Bài nhạc mẫu quản trị viên tải lên (kho nhạc nền cho mọi gói). */
export interface MusicTrack { id: string; name: string; url: string }

export interface InvitationContent {
  name1: string;
  name2: string;
  subtitle: string;
  message: string;
  closing: string;
  dressCode: string;
  families: { a: Family; b: Family };
  events: EventItem[];
  story: StoryItem[];
  banks: BankAccount[];
  photos: string[];
  music: MusicSetting;
  show: SectionToggles;
  /** Chữ trên con dấu sáp mở thiệp; để trống = tự lấy chữ cái đầu tên. */
  monogram?: string;
}

export type InvitationStatus = "draft" | "published";

export interface Invitation {
  id: string;
  owner: string;
  slug: string;
  template: string;
  category: CategoryId;
  status: InvitationStatus;
  content: InvitationContent;
  views: number;
  /** Gói của thiệp; thiệp cũ chưa có trường này được coi là "free". */
  plan?: PlanId;
  created_at: string;
  updated_at: string;
}

export interface Guest {
  id: string;
  invitation_id: string;
  name: string;
  group_name: string;
  code: string;
  created_at: string;
}

export type Attending = "yes" | "no" | "maybe";

export interface Rsvp {
  id: string;
  invitation_id: string;
  guest_id: string | null;
  name: string;
  attending: Attending;
  party_size: number;
  side: string;
  phone: string;
  note: string;
  created_at: string;
}

export interface Wish {
  id: string;
  invitation_id: string;
  name: string;
  message: string;
  hidden: boolean;
  created_at: string;
}

export interface AppUser {
  id: string;
  email: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  message: string;
}

/* ================= Gói, thanh toán, quản trị ================= */
export type PlanId = "free" | "premium" | "studio";

export interface PlanLimits {
  photos: number;
  uploadMusic: boolean;
  hideBrand: boolean;
  exportCsv: boolean;
}

export interface PlanConfig {
  id: PlanId;
  name: string;
  /** Giá (đồng). 0 = miễn phí. */
  price: number;
  unit: string;
  desc: string;
  features: string[];
  highlight?: boolean;
  cta: string;
  /** Có cho khách tự mua qua chuyển khoản không (false = liên hệ tư vấn). */
  purchasable: boolean;
  /** Thời hạn gói tính theo tháng cho TÀI KHOẢN (0 = vĩnh viễn). */
  months: number;
  limits: PlanLimits;
}

export interface TemplateOverride {
  hidden?: boolean; isNew?: boolean; popular?: boolean;
  /** Ảnh đại diện của mẫu: link ảnh, "none" = không dùng ảnh, bỏ trống = tự chọn từ ảnh mẫu của loại thiệp. */
  cover?: string;
}

export interface SiteInfo {
  email: string;
  phone: string;
  hours: string;
  address: string;
  facebook: string;
  zalo: string;
  tiktok: string;
  /** Thanh thông báo trên đầu website. */
  announcement: { on: boolean; text: string; link: string };
  /** Nhạc nền website: khách bật/tắt bằng nút nổi; mặc định khách phải bấm mới phát (trình duyệt cấm tự phát). */
  bgm: SiteBgm;
}

export interface SiteBgm {
  on: boolean;
  url: string;
  name: string;
  /** Âm lượng 0–100. */
  volume: number;
  /** Tự phát ngay khi khách chạm / bấm lần đầu vào trang (nếu khách chưa từng tắt). */
  autoStart: boolean;
}

export interface EmailTemplate { subject: string; body: string; on: boolean }
export type EmailKind = "order_created" | "order_paid" | "order_failed";

export interface SiteSettings {
  site: SiteInfo;
  emails: Record<EmailKind, EmailTemplate>;
  plans: PlanConfig[];
  /** Tài khoản nhận tiền nâng gói. */
  bank: { bin: string; account: string; holder: string };
  templates: Record<string, TemplateOverride>;
  /** Ảnh minh hoạ cho thiệp mẫu theo từng loại thiệp (quản trị tải lên trong Mẫu thiệp). */
  samplePhotos: Partial<Record<CategoryId, string[]>>;
  /** Dùng ảnh mẫu làm ảnh đại diện cho các mẫu trong thư viện. */
  thumbPhotos: boolean;
  /** Kho nhạc nền mẫu (quản trị tải lên trong /admin-ad/nhac). */
  musicLibrary: MusicTrack[];
}

export type OrderStatus = "pending" | "paid" | "failed" | "cancelled";
/** transfer = chuyển khoản VietQR (tính doanh thu); code = nhận gói bằng mã 100%; manual = quản trị đổi gói thủ công. */
export type OrderMethod = "transfer" | "code" | "manual";

export interface Order {
  id: string;
  /** Mã đơn, cũng là nội dung chuyển khoản, ví dụ TOK3P2QX. */
  code: string;
  owner: string;
  email: string;
  /** Đơn cũ (gói theo thiệp) có thiệp; đơn mới mua cho cả tài khoản nên để trống. */
  invitation_id: string | null;
  invitation_slug: string;
  plan: PlanId;
  /** Số tháng gói được cộng cho tài khoản khi duyệt (0 = vĩnh viễn). */
  months: number;
  list_price: number;
  discount: number;
  amount: number;
  promo: string;
  method: OrderMethod;
  status: OrderStatus;
  note: string;
  created_at: string;
  paid_at: string | null;
}

export interface Promo {
  code: string;
  kind: "percent" | "fixed";
  value: number;
  /** Chỉ áp dụng cho các gói này; rỗng = mọi gói. */
  plans: PlanId[];
  max_uses: number | null;
  used: number;
  expires_at: string | null;
  active: boolean;
  note: string;
  created_at: string;
}

export interface Quote { plan: PlanId; list_price: number; discount: number; amount: number; promo: string; error?: string }

export interface UserRow {
  id: string; email: string; created_at: string; invitations: number; paid_orders: number;
  /** Gói đang có hiệu lực của tài khoản. */
  plan: PlanId; plan_expires_at: string | null; locked: boolean;
}

/** Gói của tài khoản đang đăng nhập. */
export interface MyAccount { plan: PlanId; plan_expires_at: string | null; locked: boolean }

export interface PaymentEvent {
  id: string;
  provider: string;
  amount: number;
  content: string;
  order_code: string;
  result: "matched" | "no_code" | "no_order" | "amount_low" | "already_paid";
  created_at: string;
}

/* ================= Đánh giá & góp ý (trang chủ) ================= */
/** review = đánh giá công khai (có số sao); feedback = góp ý riêng, chỉ quản trị viên đọc. */
export type ReviewKind = "review" | "feedback";
export interface NewReview { name: string; rating: number | null; kind: ReviewKind; message: string }
/** Đánh giá hiện công khai (không lộ mã tài khoản hay email). */
export interface PublicReview { id: string; name: string; rating: number; message: string; member: boolean; created_at: string }
export interface Review { id: string; user_id: string | null; name: string; rating: number | null; kind: ReviewKind; message: string; hidden: boolean; created_at: string; email?: string }
