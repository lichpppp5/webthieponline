import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { DataApi } from "./api";
import type { AppUser, Guest, Invitation, MyAccount, Order, PaymentEvent, Promo, Quote, Rsvp, SiteSettings, UserRow, Wish, PublicReview, Review } from "../types";
import { reviewError, reviewName } from "../reviews";
import { safeNext } from "../safeNext";
import { normalizeContent } from "../catalog";
import { randomId } from "../format";
import { normCode, normalizeSettings } from "../plans";

const toUser = (u: User | null | undefined): AppUser | null => (u ? { id: u.id, email: u.email || "" } : null);
const fixInv = (r: Invitation): Invitation => ({ ...r, plan: r.plan || "free", content: normalizeContent(r.content || {}, r.template) });

function must<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export function supabaseApi(url: string, key: string): DataApi {
  const sb: SupabaseClient = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
  const uid = async () => {
    const { data } = await sb.auth.getUser();
    if (!data.user) throw new Error("Bạn cần đăng nhập.");
    return data.user.id;
  };

  return {
    mode: "supabase",
    async getUser() {
      const { data } = await sb.auth.getSession();
      return toUser(data.session?.user);
    },
    async accessToken() {
      const { data } = await sb.auth.getSession();
      return data.session?.access_token || null;
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((_e, s) => cb(toUser(s?.user)));
      return () => data.subscription.unsubscribe();
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message === "Invalid login credentials" ? "Email hoặc mật khẩu không đúng." : error.message);
    },
    googleEnabled: process.env.NEXT_PUBLIC_GOOGLE_AUTH === "1",
    async signInWithGoogleIdToken(token, nonce) {
      const { error } = await sb.auth.signInWithIdToken({ provider: "google", token, nonce });
      if (error) throw new Error(/not enabled|Unsupported provider/i.test(error.message) ? "Đăng nhập Google chưa được bật trên máy chủ." : error.message);
    },
    async signInWithGoogle(next) {
      const back = `${window.location.origin}/dang-nhap?google=1&tiep=${encodeURIComponent(safeNext(next))}`;
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back, queryParams: { prompt: "select_account" } } });
      if (error) throw new Error(/not enabled|Unsupported provider/i.test(error.message) ? "Đăng nhập Google chưa được bật trên máy chủ." : error.message);
    },
    async signUp(email, password) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/bang-dieu-khien" } });
      if (error) throw new Error(error.message);
      return { needsConfirm: !data.session };
    },
    async resetPassword(email) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/dang-nhap" });
      if (error) throw new Error(error.message);
    },
    async signOut() {
      await sb.auth.signOut();
    },

    async listMyInvitations() {
      const id = await uid();
      const rows = must(await sb.from("invitations").select("*").eq("owner", id).order("updated_at", { ascending: false }));
      return (rows as Invitation[]).map(fixInv);
    },
    async getInvitation(id) {
      const r = must(await sb.from("invitations").select("*").eq("id", id).maybeSingle());
      return r ? fixInv(r as Invitation) : null;
    },
    async getPublicInvitation(slug) {
      // Đọc qua hàm máy chủ theo đúng đường link, không cho liệt kê toàn bộ thiệp.
      const { data, error } = await sb.rpc("public_invitation", { p_slug: slug });
      if (error) throw new Error(error.message);
      const r = Array.isArray(data) ? data[0] : data;
      return r ? fixInv(r as Invitation) : null;
    },
    async isSlugAvailable(slug, exceptId) {
      const { data, error } = await sb.rpc("slug_available", { p_slug: slug, p_except: exceptId || null });
      if (error) throw new Error(error.message);
      return !!data;
    },
    async createInvitation(input) {
      const owner = await uid();
      const r = must(await sb.from("invitations").insert({ ...input, owner, status: input.status || "draft" }).select("*").single());
      return fixInv(r as Invitation);
    },
    async updateInvitation(id, patch) {
      const r = must(await sb.from("invitations").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id).select("*").single());
      return fixInv(r as Invitation);
    },
    async deleteInvitation(id) {
      must(await sb.from("invitations").delete().eq("id", id));
    },
    async recordView(slug) {
      await sb.rpc("record_view", { p_slug: slug });
    },
    async uploadFile(file, kind, ext) {
      const owner = await uid();
      const path = `${owner}/${kind}/${Date.now()}-${randomId(6)}.${ext}`;
      const { error } = await sb.storage.from("media").upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type || undefined });
      if (error) throw new Error(error.message);
      return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
    },

    async listGuests(invitationId) {
      return must(await sb.from("guests").select("*").eq("invitation_id", invitationId).order("created_at", { ascending: false })) as Guest[];
    },
    async addGuest(invitationId, name, group) {
      return must(await sb.from("guests").insert({ invitation_id: invitationId, name, group_name: group, code: randomId(6) }).select("*").single()) as Guest;
    },
    async deleteGuest(id) {
      must(await sb.from("guests").delete().eq("id", id));
    },
    async getGuestName(invitationId, code) {
      const { data } = await sb.rpc("guest_by_code", { p_invitation: invitationId, p_code: code });
      const row = Array.isArray(data) ? data[0] : data;
      return row ? { id: row.id, name: row.name } : null;
    },

    async listRsvps(invitationId) {
      return must(await sb.from("rsvps").select("*").eq("invitation_id", invitationId).order("created_at", { ascending: false })) as Rsvp[];
    },
    async submitRsvp(r, prev) {
      const { data, error } = await sb.rpc("submit_rsvp", {
        p_invitation: r.invitation_id, p_guest: r.guest_id, p_prev: prev?.id ?? null, p_token: prev?.token ?? null,
        p_name: r.name, p_attending: r.attending, p_party: r.party_size, p_side: r.side, p_phone: r.phone, p_note: r.note,
      });
      if (error) throw new Error(error.message);
      const row = Array.isArray(data) ? data[0] : data;
      return { id: row.id, token: row.token };
    },
    async deleteRsvp(id) {
      must(await sb.from("rsvps").delete().eq("id", id));
    },

    async listPublicWishes(invitationId) {
      return (must(await sb.rpc("public_wishes", { p_invitation: invitationId })) as Wish[]) || [];
    },
    async listAllWishes(invitationId) {
      return must(await sb.from("wishes").select("*").eq("invitation_id", invitationId).order("created_at", { ascending: false })) as Wish[];
    },
    async submitWish(invitationId, name, message) {
      must(await sb.from("wishes").insert({ invitation_id: invitationId, name, message }));
    },
    async setWishHidden(id, hidden) {
      must(await sb.from("wishes").update({ hidden }).eq("id", id));
    },
    async deleteWish(id) {
      must(await sb.from("wishes").delete().eq("id", id));
    },
    async listReviews() {
      const { data, error } = await sb.rpc("list_reviews");
      if (error) return [];
      return (data as PublicReview[]) || [];
    },
    async submitReview(r) {
      const { data: s } = await sb.auth.getSession();
      const user = s.session?.user;
      const err = reviewError(r, !!user);
      if (err) throw new Error(err);
      const { error } = await sb.from("reviews").insert({
        user_id: user?.id ?? null, name: reviewName(r.name), rating: r.kind === "review" ? r.rating : null, kind: r.kind, message: r.message.trim(),
      });
      if (error) throw new Error(/too many|giới hạn/i.test(error.message) ? error.message : /violates|check/i.test(error.message) ? "Nội dung chưa hợp lệ, hãy kiểm tra lại tên và lời nhắn." : error.message);
    },
    async submitContact(m) {
      must(await sb.from("contacts").insert(m));
    },

    async getSettings() {
      const { data } = await sb.from("settings").select("data").eq("id", 1).maybeSingle();
      return normalizeSettings((data?.data as Partial<SiteSettings>) || null);
    },
    async templateUsage() {
      const { data } = await sb.rpc("template_usage");
      return Object.fromEntries(((data as { template: string; published: number }[]) || []).map((r) => [r.template, Number(r.published)]));
    },
    async quoteOrder(plan, promo) {
      const rows = must(await sb.rpc("quote_order", { p_plan: plan, p_promo: normCode(promo) })) as (Quote & { error: string | null })[];
      const q = Array.isArray(rows) ? rows[0] : rows;
      return { ...q, error: q.error || undefined };
    },
    async myAccount() {
      const id = await uid();
      await sb.rpc("sync_my_plan");
      const r = must(await sb.from("profiles").select("plan,plan_expires_at,locked").eq("id", id).maybeSingle()) as MyAccount | null;
      return r ? { plan: r.plan || "free", plan_expires_at: r.plan_expires_at, locked: !!r.locked } : { plan: "free", plan_expires_at: null, locked: false };
    },
    async createOrder(plan, promo) {
      return must(await sb.rpc("create_account_order", { p_plan: plan, p_promo: normCode(promo) })) as Order;
    },
    async listMyOrders() {
      const id = await uid();
      return must(await sb.from("orders").select("*").eq("owner", id).order("created_at", { ascending: false })) as Order[];
    },
    async cancelOrder(id) {
      must(await sb.rpc("cancel_order", { p_order: id }));
    },

    async isAdmin() {
      const { data, error } = await sb.rpc("is_admin");
      return !error && !!data;
    },
    async adminGate() {
      // admin_gate: có trong bảng admins hay không (chưa xét 2 lớp). is_admin() ở máy chủ mới đòi phiên aal2.
      const { data: member, error } = await sb.rpc("admin_gate");
      if (error || !member) return { member: false, mfa: "ok" as const };
      const [{ data: f }, { data: aal }] = await Promise.all([sb.auth.mfa.listFactors(), sb.auth.mfa.getAuthenticatorAssuranceLevel()]);
      const totp = f?.totp?.find((x) => x.status === "verified");
      if (!totp) {
        // Quản trị viên đã tắt yêu cầu 2 lớp bằng SQL (khôi phục khẩn cấp) thì is_admin() vẫn đúng ở aal1.
        const { data: okNow } = await sb.rpc("is_admin");
        return { member: true, mfa: okNow ? ("ok" as const) : ("setup" as const) };
      }
      return aal?.currentLevel === "aal2" ? { member: true, mfa: "ok" as const } : { member: true, mfa: "verify" as const, factorId: totp.id };
    },
    async mfaEnroll() {
      // Bỏ các lần bật dở dang (chưa xác nhận) để không bị trùng.
      const { data: f } = await sb.auth.mfa.listFactors();
      for (const x of f?.all || []) if (x.factor_type === "totp" && x.status !== "verified") await sb.auth.mfa.unenroll({ factorId: x.id });
      const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: `Quản trị ${new Date().toISOString().slice(0, 16)}` });
      if (error || !data) throw new Error(error?.message || "Chưa bật được xác thực 2 lớp.");
      return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
    },
    async mfaVerify(factorId, code) {
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId, code: code.replace(/\s/g, "") });
      if (error) throw new Error(/invalid|expired/i.test(error.message) ? "Mã không đúng hoặc đã hết hạn, hãy nhập mã mới." : error.message);
    },
    async saveSettings(st) {
      must(await sb.from("settings").update({ data: st, updated_at: new Date().toISOString() }).eq("id", 1));
    },
    async adminListUsers() {
      return must(await sb.rpc("admin_list_users")) as UserRow[];
    },
    async adminListInvitations() {
      const [inv, prof] = await Promise.all([
        sb.from("invitations").select("*").order("updated_at", { ascending: false }).limit(1000),
        sb.from("profiles").select("id,email"),
      ]);
      const emails = new Map(((must(prof) || []) as { id: string; email: string }[]).map((p) => [p.id, p.email]));
      return (must(inv) as Invitation[]).map((i) => ({ ...fixInv(i), owner_email: emails.get(i.owner) || "" }));
    },
    async adminListOrders() {
      return must(await sb.from("orders").select("*").order("created_at", { ascending: false }).limit(2000)) as Order[];
    },
    async adminSetOrderStatus(id, status, note) {
      must(await sb.rpc("admin_set_order_status", { p_order: id, p_status: status, p_note: note ?? null }));
    },
    async adminSetUserPlan(userId, plan, months, note) {
      must(await sb.rpc("admin_set_user_plan", { p_user: userId, p_plan: plan, p_months: months, p_note: note }));
    },
    async adminSetUserLocked(userId, locked) {
      must(await sb.rpc("admin_set_user_locked", { p_user: userId, p_locked: locked }));
    },
    async adminListPromos() {
      return must(await sb.from("promos").select("*").order("created_at", { ascending: false })) as Promo[];
    },
    async adminSavePromo(p) {
      const code = normCode(p.code);
      if (!code) throw new Error("Hãy nhập mã.");
      must(await sb.from("promos").upsert({ ...p, code }, { onConflict: "code" }));
    },
    async adminListPaymentEvents() {
      return must(await sb.from("payment_events").select("id,provider,amount,content,order_code,result,created_at").order("created_at", { ascending: false }).limit(50)) as PaymentEvent[];
    },
    async adminListReviews() {
      const [rv, prof] = await Promise.all([
        sb.from("reviews").select("*").order("created_at", { ascending: false }).limit(500),
        sb.from("profiles").select("id,email"),
      ]);
      const emails = new Map(((prof.data || []) as { id: string; email: string }[]).map((p) => [p.id, p.email]));
      return (must(rv) as Review[]).map((r) => ({ ...r, email: r.user_id ? emails.get(r.user_id) : undefined }));
    },
    async adminSetReviewHidden(id, hidden) {
      must(await sb.from("reviews").update({ hidden }).eq("id", id));
    },
    async adminDeleteReview(id) {
      must(await sb.from("reviews").delete().eq("id", id));
    },
    async adminDeletePromo(code) {
      must(await sb.from("promos").delete().eq("code", code));
    },
  };
}
