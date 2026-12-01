// Chỉ dùng trên máy chủ (route API). Gửi email qua Resend (https://resend.com).
// Biến môi trường: RESEND_API_KEY, EMAIL_FROM (ví dụ "ThiepMungOnline <thong-bao@ten-mien.vn>", tên miền đã xác minh trong Resend).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { EmailKind, Invitation, Order, SiteSettings } from "../types";
import { BANKMAP, CATMAP, getTemplate } from "../catalog";
import { PLAN_LABEL, fmtVnd, monthsLabel, normalizeSettings } from "../plans";
import { SITE } from "../site";

export const emailConfigured = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
export const serviceConfigured = () => !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export function serviceClient(): SupabaseClient {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Người gọi API (từ token đăng nhập Supabase gửi kèm header Authorization). */
export async function callerFrom(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data } = await sb.auth.getUser(token);
  if (!data.user) return null;
  const { data: admin } = await sb.rpc("is_admin");
  return { id: data.user.id, email: data.user.email || "", admin: !!admin };
}

export async function loadSettings(sb: SupabaseClient): Promise<SiteSettings> {
  const { data } = await sb.from("settings").select("data").eq("id", 1).maybeSingle();
  return normalizeSettings((data?.data as Partial<SiteSettings>) || null);
}

export const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

export function orderVars(o: Pick<Order, "email" | "code" | "amount" | "plan" | "invitation_id"> & { months?: number }, settings: SiteSettings, inv?: Pick<Invitation, "content" | "template"> | null) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || SITE.url;
  let thiep = "của bạn";
  if (inv) { const cat = CATMAP[getTemplate(inv.template).cat]; thiep = cat.two ? `${inv.content.name1} & ${inv.content.name2}` : inv.content.name1; }
  return {
    email: o.email, ma_don: o.code, so_tien: fmtVnd(o.amount), goi: PLAN_LABEL[o.plan], thoi_han: monthsLabel(o.months || 0), thiep, link: `${base}/nang-cap`,
    ngan_hang: BANKMAP[settings.bank.bin] || settings.bank.bin, so_tk: settings.bank.account, chu_tk: settings.bank.holder, ten_web: SITE.name,
  };
}

export async function sendEmail(to: string, subject: string, text: string) {
  if (!emailConfigured()) return { ok: false, error: "Chưa cấu hình RESEND_API_KEY / EMAIL_FROM" };
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#2a2230">${text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')}</div>`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text, html }),
  });
  if (!r.ok) return { ok: false, error: `Resend trả lỗi ${r.status}: ${(await r.text()).slice(0, 200)}` };
  return { ok: true as const };
}

/** Gửi email theo mẫu cho một đơn (bỏ qua nếu mẫu đang tắt hoặc thiếu cấu hình). */
export async function sendOrderEmail(sb: SupabaseClient, orderId: string, kind: EmailKind) {
  if (!emailConfigured()) return { ok: false, error: "Chưa cấu hình gửi email" };
  const { data: o } = await sb.from("orders").select("*").eq("id", orderId).maybeSingle();
  if (!o) return { ok: false, error: "Không tìm thấy đơn" };
  const settings = await loadSettings(sb);
  const tpl = settings.emails[kind];
  if (!tpl.on) return { ok: false, error: "Mẫu email đang tắt" };
  if (!o.email) return { ok: false, error: "Đơn không có email" };
  const { data: inv } = o.invitation_id ? await sb.from("invitations").select("content,template").eq("id", o.invitation_id).maybeSingle() : { data: null };
  const vars = orderVars(o as Order, settings, inv as Invitation | null);
  return sendEmail(o.email, fill(tpl.subject, vars), fill(tpl.body, vars));
}
