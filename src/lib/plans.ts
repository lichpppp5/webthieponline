// Gói, giá, mã khuyến mãi và cấu hình mặc định. Quản trị viên sửa được trong /quan-tri.
import type { EmailKind, EmailTemplate, Invitation, PlanConfig, PlanId, PlanLimits, Promo, Quote, SiteInfo, SiteSettings } from "./types";
import { SITE } from "./site";
import { stripVN } from "./format";

export const DEFAULT_PLANS: PlanConfig[] = [
  {
    id: "free", name: "Miễn phí", price: 0, unit: "mãi mãi", purchasable: false, cta: "Bắt đầu miễn phí",
    desc: "Đủ để gửi một tấm thiệp đẹp cho người thân.",
    features: ["Tất cả mẫu thiệp", "Xác nhận tham dự & sổ lưu bút", "Mã VietQR mừng cưới", "Tối đa 12 ảnh", "Nhạc nền có sẵn"],
    limits: { photos: 12, uploadMusic: false, hideBrand: false, exportCsv: false },
  },
  {
    id: "premium", name: "Cao cấp", price: 199000, unit: "mỗi thiệp", purchasable: true, highlight: true, cta: "Nâng cấp thiệp",
    desc: "Cho ngày trọng đại, không giới hạn và không quảng cáo.",
    features: ["Mọi thứ của gói Miễn phí", "Tối đa 30 ảnh & chuyện tình yêu", "Tải nhạc riêng của bạn", "Xuất danh sách khách ra Excel", "Ẩn dòng chữ “Tạo bởi ThiepOnline”"],
    limits: { photos: 30, uploadMusic: true, hideBrand: true, exportCsv: true },
  },
  {
    id: "studio", name: "Trọn gói", price: 990000, unit: "mỗi thiệp", purchasable: false, cta: "Liên hệ tư vấn",
    desc: "Đội ngũ thiết kế làm thiệp riêng theo ảnh cưới của bạn.",
    features: ["Mọi thứ của gói Cao cấp", "Thiết kế riêng theo tông ảnh", "Chỉnh sửa không giới hạn trong 30 ngày", "Hỗ trợ qua Zalo"],
    limits: { photos: 60, uploadMusic: true, hideBrand: true, exportCsv: true },
  },
];

export const DEFAULT_SITE: SiteInfo = {
  email: SITE.contact.email, phone: SITE.contact.phone, hours: SITE.contact.hours, address: SITE.contact.address,
  facebook: SITE.social.facebook, zalo: SITE.social.zalo, tiktok: SITE.social.tiktok,
  announcement: { on: false, text: "", link: "" },
};

/** Mẫu email. Biến: {email} {ma_don} {so_tien} {goi} {thiep} {link} {ngan_hang} {so_tk} {chu_tk} {ten_web} */
export const DEFAULT_EMAILS: Record<EmailKind, EmailTemplate> = {
  order_created: {
    on: true, subject: "Hướng dẫn thanh toán đơn {ma_don}",
    body: "Chào bạn,\n\nCảm ơn bạn đã chọn gói {goi} cho thiệp {thiep}.\n\nVui lòng chuyển khoản {so_tien} tới:\n- Ngân hàng: {ngan_hang}\n- Số tài khoản: {so_tk}\n- Chủ tài khoản: {chu_tk}\n- Nội dung: {ma_don}\n\nThiệp sẽ được nâng cấp ngay khi chúng tôi nhận được tiền. Xem trạng thái tại: {link}\n\n{ten_web}",
  },
  order_paid: {
    on: true, subject: "Thiệp {thiep} đã được nâng cấp",
    body: "Chào bạn,\n\nChúng tôi đã nhận {so_tien} cho đơn {ma_don}. Thiệp {thiep} đã lên gói {goi}, mọi tính năng của gói đã được mở.\n\nQuản lý thiệp: {link}\n\nChúc ngày vui thật trọn vẹn!\n{ten_web}",
  },
  order_failed: {
    on: true, subject: "Chưa xác nhận được thanh toán {ma_don}",
    body: "Chào bạn,\n\nChúng tôi chưa tìm thấy khoản chuyển khoản khớp với đơn {ma_don} ({so_tien}). Nếu bạn đã chuyển, hãy trả lời email này kèm ảnh chụp giao dịch để được hỗ trợ.\n\n{ten_web}",
  },
};

export const DEFAULT_SETTINGS: SiteSettings = {
  site: DEFAULT_SITE,
  emails: DEFAULT_EMAILS,
  plans: DEFAULT_PLANS,
  // TODO: quản trị viên điền tài khoản nhận tiền thật trong /quan-tri/cai-dat
  bank: { bin: "", account: "", holder: "" },
  templates: {},
};

/** Ghép cấu hình đã lưu với mặc định, để thêm trường mới không làm hỏng dữ liệu cũ. */
export function normalizeSettings(s: Partial<SiteSettings> | null | undefined): SiteSettings {
  const plans = DEFAULT_PLANS.map((d) => {
    const saved = s?.plans?.find((p) => p.id === d.id);
    return saved ? { ...d, ...saved, limits: { ...d.limits, ...(saved.limits || {}) } } : d;
  });
  const emails = Object.fromEntries((Object.keys(DEFAULT_EMAILS) as EmailKind[]).map((k) => [k, { ...DEFAULT_EMAILS[k], ...(s?.emails?.[k] || {}) }])) as Record<EmailKind, EmailTemplate>;
  return {
    site: { ...DEFAULT_SITE, ...(s?.site || {}), announcement: { ...DEFAULT_SITE.announcement, ...(s?.site?.announcement || {}) } },
    emails, plans, bank: { ...DEFAULT_SETTINGS.bank, ...(s?.bank || {}) }, templates: { ...(s?.templates || {}) },
  };
}

export const PLAN_LABEL: Record<PlanId, string> = { free: "Miễn phí", premium: "Cao cấp", studio: "Trọn gói" };
export const planOf = (inv?: Pick<Invitation, "plan"> | null): PlanId => inv?.plan || "free";
export function limitsOf(settings: SiteSettings, plan: PlanId): PlanLimits {
  return (settings.plans.find((p) => p.id === plan) || settings.plans[0]).limits;
}

export const fmtVnd = (n: number) => `${Math.round(n || 0).toLocaleString("vi-VN")}đ`;
export const normCode = (s: string) => stripVN(s).toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 30);

/** Kiểm tra mã khuyến mãi; trả về lỗi bằng tiếng Việt nếu không dùng được. */
export function promoError(p: Promo | undefined, plan: PlanId, now = new Date()): string {
  if (!p || !p.active) return "Mã khuyến mãi không tồn tại hoặc đã tắt.";
  if (p.expires_at && new Date(p.expires_at) < now) return "Mã khuyến mãi đã hết hạn.";
  if (p.max_uses != null && p.used >= p.max_uses) return "Mã khuyến mãi đã hết lượt dùng.";
  if (p.plans.length && !p.plans.includes(plan)) return "Mã này không áp dụng cho gói đã chọn.";
  return "";
}

export function quote(settings: SiteSettings, plan: PlanId, promo?: Promo, code = ""): Quote {
  const cfg = settings.plans.find((p) => p.id === plan);
  const list = cfg?.price || 0;
  if (!code) return { plan, list_price: list, discount: 0, amount: list, promo: "" };
  const err = promoError(promo, plan);
  if (err) return { plan, list_price: list, discount: 0, amount: list, promo: "", error: err };
  const off = promo!.kind === "percent" ? Math.round((list * Math.min(100, promo!.value)) / 100) : Math.min(list, promo!.value);
  return { plan, list_price: list, discount: off, amount: Math.max(0, list - off), promo: promo!.code };
}

/** Mã đơn = nội dung chuyển khoản. Bỏ các ký tự dễ nhầm (0/O, 1/I). */
export function newOrderCode() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const b = crypto.getRandomValues(new Uint8Array(6));
  return "TO" + Array.from(b, (x) => a[x % a.length]).join("");
}

/** Email quản trị cho chế độ demo (Supabase dùng bảng admins). */
export function demoAdminEmails(): string[] {
  const env = process.env.NEXT_PUBLIC_ADMIN_EMAILS || "";
  const list = env.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
  return list.length ? list : ["admin@thieponline.local"];
}
