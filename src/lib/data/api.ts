import type { AppUser, Attending, CategoryId, ContactMessage, Guest, Invitation, InvitationContent, InvitationStatus, MyAccount, Order, OrderStatus, PaymentEvent, PlanId, Promo, Quote, Rsvp, SiteSettings, UserRow, Wish, NewReview, PublicReview, Review } from "../types";

export interface NewInvitation {
  template: string;
  category: CategoryId;
  slug: string;
  content: InvitationContent;
  status?: InvitationStatus;
}
export type InvitationPatch = Partial<Pick<Invitation, "template" | "category" | "slug" | "status" | "content">>;

/** Vé để khách sửa lại câu trả lời của chính mình (lưu trong trình duyệt của khách). */
export interface RsvpTicket { id: string; token: string }

export interface NewRsvp {
  invitation_id: string;
  guest_id: string | null;
  name: string;
  attending: Attending;
  party_size: number;
  side: string;
  phone: string;
  note: string;
}

export interface AdminGate { member: boolean; mfa: "ok" | "setup" | "verify"; factorId?: string }

export interface DataApi {
  mode: "supabase" | "demo";
  // auth
  getUser(): Promise<AppUser | null>;
  /** Token đăng nhập để gọi API của máy chủ (null ở chế độ demo). */
  accessToken(): Promise<string | null>;
  onAuthChange(cb: (u: AppUser | null) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  /** Có hiện nút "Tiếp tục với Google" không (Supabase: cần bật Google và đặt NEXT_PUBLIC_GOOGLE_AUTH=1). */
  googleEnabled: boolean;
  /** Đăng nhập / đăng ký bằng Google. Supabase: chuyển sang trang Google rồi quay lại `next`. Demo: giả lập bằng email nhập vào. */
  signInWithGoogle(next: string, demoEmail?: string): Promise<void>;
  /** Google One Tap: đăng nhập bằng mã (ID token) Google trả về ngay trên trang, không cần chuyển trang. */
  signInWithGoogleIdToken(token: string, nonce: string): Promise<void>;
  signUp(email: string, password: string): Promise<{ needsConfirm: boolean }>;
  resetPassword(email: string): Promise<void>;
  signOut(): Promise<void>;
  // invitations
  listMyInvitations(): Promise<Invitation[]>;
  getInvitation(id: string): Promise<Invitation | null>;
  getPublicInvitation(slug: string): Promise<Invitation | null>;
  isSlugAvailable(slug: string, exceptId?: string): Promise<boolean>;
  createInvitation(input: NewInvitation): Promise<Invitation>;
  updateInvitation(id: string, patch: InvitationPatch): Promise<Invitation>;
  deleteInvitation(id: string): Promise<void>;
  recordView(slug: string): Promise<void>;
  uploadFile(file: Blob, kind: "photo" | "music", ext: string): Promise<string>;
  // guests
  listGuests(invitationId: string): Promise<Guest[]>;
  addGuest(invitationId: string, name: string, group: string): Promise<Guest>;
  deleteGuest(id: string): Promise<void>;
  getGuestName(invitationId: string, code: string): Promise<{ id: string; name: string } | null>;
  // rsvps
  listRsvps(invitationId: string): Promise<Rsvp[]>;
  /**
   * Gửi xác nhận tham dự. Có `prev` (vé lần trước lưu trên máy khách) hoặc khách mở bằng link riêng
   * thì cập nhật đúng câu trả lời cũ thay vì tạo dòng mới (không bị trùng).
   */
  submitRsvp(r: NewRsvp, prev?: RsvpTicket | null): Promise<RsvpTicket>;
  deleteRsvp(id: string): Promise<void>;
  // wishes
  listPublicWishes(invitationId: string): Promise<Wish[]>;
  listAllWishes(invitationId: string): Promise<Wish[]>;
  submitWish(invitationId: string, name: string, message: string): Promise<void>;
  setWishHidden(id: string, hidden: boolean): Promise<void>;
  deleteWish(id: string): Promise<void>;
  // contact
  submitContact(m: ContactMessage): Promise<void>;
  // đánh giá & góp ý trên trang chủ (ai cũng viết được; khách chưa đăng nhập phải đặt tên)
  listReviews(): Promise<PublicReview[]>;
  submitReview(r: NewReview): Promise<void>;

  // cấu hình chung (ai cũng đọc được; chỉ quản trị viên lưu)
  getSettings(): Promise<SiteSettings>;
  /** Số thiệp đã phát hành theo từng mẫu (số liệu thật). */
  templateUsage(): Promise<Record<string, number>>;
  // nâng gói bằng chuyển khoản VietQR
  quoteOrder(plan: PlanId, promo: string): Promise<Quote>;
  /** Gói của tài khoản đang đăng nhập (đồng thời đồng bộ gói cho mọi thiệp của tài khoản). */
  myAccount(): Promise<MyAccount>;
  /** Tạo đơn nâng gói cho TÀI KHOẢN. Nếu mã giảm 100% thì đơn được duyệt ngay. */
  createOrder(plan: PlanId, promo: string): Promise<Order>;
  listMyOrders(): Promise<Order[]>;
  cancelOrder(id: string): Promise<void>;

  // quản trị
  isAdmin(): Promise<boolean>;
  /**
   * Bước tiếp theo khi vào trang quản trị: member = có trong danh sách quản trị;
   * mfa = "ok" (vào được), "setup" (phải bật xác thực 2 lớp), "verify" (phải nhập mã 6 số).
   */
  adminGate(): Promise<AdminGate>;
  /** Bắt đầu bật xác thực 2 lớp: trả mã QR (ảnh) và khoá bí mật để nhập tay vào ứng dụng xác thực. */
  mfaEnroll(): Promise<{ factorId: string; qr: string; secret: string }>;
  /** Xác nhận mã 6 số (dùng cho cả lần bật đầu tiên và mỗi lần đăng nhập). */
  mfaVerify(factorId: string, code: string): Promise<void>;
  saveSettings(s: SiteSettings): Promise<void>;
  adminListUsers(): Promise<UserRow[]>;
  adminListInvitations(): Promise<(Invitation & { owner_email: string })[]>;
  adminListOrders(): Promise<Order[]>;
  /** Duyệt (paid) hoặc từ chối (failed) đơn. Duyệt thì tài khoản lên gói của đơn. */
  adminSetOrderStatus(id: string, status: OrderStatus, note?: string): Promise<void>;
  /** Đổi gói thủ công cho một tài khoản, months = 0 là vĩnh viễn (ghi lại thành đơn "manual", không tính doanh thu). */
  adminSetUserPlan(userId: string, plan: PlanId, months: number, note: string): Promise<void>;
  /** Khoá / mở khoá tài khoản: bị khoá thì không tạo, sửa thiệp hay mua gói được, thiệp không hiện với khách. */
  adminSetUserLocked(userId: string, locked: boolean): Promise<void>;
  adminListPromos(): Promise<Promo[]>;
  adminSavePromo(p: Omit<Promo, "used" | "created_at">): Promise<void>;
  adminDeletePromo(code: string): Promise<void>;
  /** Giao dịch ngân hàng nhận qua webhook (chỉ có khi dùng Supabase). */
  adminListPaymentEvents(): Promise<PaymentEvent[]>;
  adminListReviews(): Promise<Review[]>;
  adminSetReviewHidden(id: string, hidden: boolean): Promise<void>;
  adminDeleteReview(id: string): Promise<void>;
}
