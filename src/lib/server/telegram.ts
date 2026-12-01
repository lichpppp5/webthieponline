// Chỉ dùng trên máy chủ. Bot Telegram báo đơn mới / tài khoản mới cho quản trị viên,
// kèm nút Duyệt / Từ chối đơn và Khoá / Mở khoá tài khoản (bấm xong phải xác nhận thêm một lần).
// Telegram gọi về /api/telegram/webhook (cần tên miền https). Chỉ các chat ID đã cấu hình mới bấm nút được.
import { randomBytes, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Order, PlanId } from "../types";
import { PLAN_LABEL, activePlan, fmtVnd, monthsLabel } from "../plans";
import { SITE } from "../site";
import { sendOrderEmail } from "./email";

export interface TgConfig {
  token: string;
  /** Chuỗi bí mật Telegram gửi kèm mỗi lần gọi webhook (header X-Telegram-Bot-Api-Secret-Token). */
  secret: string;
  /** Chat được nhận thông báo và được bấm nút. */
  chats: string[];
  /** Chat vừa nhắn /start cho bot (để chọn nhanh trong trang quản trị). */
  seen: { id: string; title: string; at: string }[];
  signup: boolean;
  orders: boolean;
}
const EMPTY: TgConfig = { token: "", secret: "", chats: [], seen: [], signup: true, orders: true };

type Kb = { inline_keyboard: { text: string; callback_data?: string; url?: string }[][] };
const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const when = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false }) : "");
const day = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "");
const siteBase = () => (process.env.NEXT_PUBLIC_SITE_URL || SITE.url).replace(/\/$/, "");

/* ---------------- cấu hình ---------------- */
export async function tgConfig(sb: SupabaseClient): Promise<TgConfig> {
  const { data } = await sb.from("private_settings").select("data").eq("id", 1).maybeSingle();
  const tg = ((data?.data as { tg?: Partial<TgConfig> } | null)?.tg || {}) as Partial<TgConfig>;
  return { ...EMPTY, ...tg, chats: (tg.chats || []).map(String), seen: tg.seen || [] };
}
export async function saveTgConfig(sb: SupabaseClient, patch: Partial<TgConfig>) {
  const { data } = await sb.from("private_settings").select("data").eq("id", 1).maybeSingle();
  const all = (data?.data as Record<string, unknown>) || {};
  const tg = { ...EMPTY, ...((all.tg as Partial<TgConfig>) || {}), ...patch };
  const { error } = await sb.from("private_settings").upsert({ id: 1, data: { ...all, tg }, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  return tg as TgConfig;
}
export const newSecret = () => randomBytes(24).toString("hex");
export function sameSecret(a: string, b: string) {
  const x = Buffer.from(a || ""), y = Buffer.from(b || "");
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
}
export const tgReady = (c: TgConfig) => !!(c.token && c.chats.length);

/* ---------------- gọi Telegram ---------------- */
export async function tgCall<T = unknown>(token: string, method: string, body: Record<string, unknown> = {}): Promise<T> {
  const r = await fetch(`https://api.telegram.org/bot${token.trim()}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
  });
  const d = (await r.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
  if (!d.ok) throw new Error(d.description ? `Telegram: ${d.description}` : `Telegram HTTP ${r.status}`);
  return d.result as T;
}

/** Gửi tới mọi chat quản trị. Trả về số chat gửi được; lỗi của từng chat không làm hỏng các chat khác. */
export async function sendAdmins(c: TgConfig, text: string, keyboard?: Kb) {
  if (!tgReady(c)) return 0;
  const res = await Promise.allSettled(c.chats.map((chat) =>
    tgCall(c.token, "sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true, ...(keyboard ? { reply_markup: keyboard } : {}) })));
  res.forEach((r) => r.status === "rejected" && console.warn("[telegram]", (r.reason as Error).message));
  return res.filter((r) => r.status === "fulfilled").length;
}

/* ---------------- thẻ đơn hàng ---------------- */
const METHOD: Record<Order["method"], string> = { transfer: "Chuyển khoản VietQR", code: "Nhận bằng mã", manual: "Đổi thủ công" };
const STATUS: Record<Order["status"], string> = { pending: "⏳ Chờ chuyển khoản", paid: "✅ Đã thanh toán", failed: "❌ Đã từ chối", cancelled: "🚫 Khách đã huỷ" };
type Profile = { id: string; email: string; created_at: string; plan: PlanId; plan_expires_at: string | null; locked: boolean };

async function loadOrder(sb: SupabaseClient, id: string) {
  const { data: o } = await sb.from("orders").select("*").eq("id", id).maybeSingle();
  if (!o) return null;
  const { data: p } = await sb.from("profiles").select("id,email,created_at,plan,plan_expires_at,locked").eq("id", o.owner).maybeSingle();
  return { o: o as Order, p: (p as Profile | null) || null };
}

function orderText(o: Order, p: Profile | null, extra = "") {
  const lines = [
    `🧾 <b>Đơn ${esc(o.code)}</b> · ${esc(SITE.name)}`,
    `Tài khoản: <b>${esc(o.email || p?.email || "—")}</b>`,
    `Gói: <b>${esc(PLAN_LABEL[o.plan])}</b>${o.plan !== "free" ? ` · ${esc(monthsLabel(o.months || 0))}` : ""}${o.invitation_slug ? ` · thiệp /t/${esc(o.invitation_slug)}` : " · mọi thiệp"}`,
    `Số tiền: <b>${esc(fmtVnd(o.amount))}</b>${o.discount > 0 ? ` (giảm ${esc(fmtVnd(o.discount))}, mã ${esc(o.promo)})` : ""}`,
    `Nội dung CK: <code>${esc(o.code)}</code> · ${esc(METHOD[o.method])}`,
    `Tạo lúc: ${esc(when(o.created_at))}`,
    `Trạng thái: <b>${STATUS[o.status]}</b>${o.paid_at ? ` lúc ${esc(when(o.paid_at))}` : ""}`,
  ];
  if (p) {
    const cur = activePlan(p);
    lines.push(`Gói hiện tại của tài khoản: <b>${esc(PLAN_LABEL[cur])}</b>${cur !== "free" ? (p.plan_expires_at ? ` đến ${esc(day(p.plan_expires_at))}` : " vĩnh viễn") : ""}${p.locked ? " · 🔒 đang khoá" : ""}`);
  }
  if (o.note) lines.push(`Ghi chú: ${esc(o.note)}`);
  return lines.join("\n") + extra;
}
const orderKb = (o: Order): Kb => ({
  inline_keyboard: o.status === "pending" || o.status === "failed"
    ? [[{ text: "✅ Duyệt & nâng gói", callback_data: `o:ok:${o.id}` }, ...(o.status === "pending" ? [{ text: "❌ Từ chối", callback_data: `o:no:${o.id}` }] : [])],
       [{ text: "Mở trang Thanh toán", url: `${siteBase()}/quan-tri/thanh-toan` }]]
    : [[{ text: "Mở trang Thanh toán", url: `${siteBase()}/quan-tri/thanh-toan` }]],
});

/** Báo đơn mới (mỗi đơn một lần). */
export async function notifyNewOrder(sb: SupabaseClient, orderId: string) {
  const c = await tgConfig(sb);
  if (!tgReady(c) || !c.orders) return { ok: false, reason: "off" };
  // Giành quyền báo đơn một cách nguyên tử để gọi trùng không bị báo hai lần.
  const { data: claimed } = await sb.from("orders").update({ tg_notified_at: new Date().toISOString() }).eq("id", orderId).is("tg_notified_at", null).select("id");
  if (!claimed?.length) return { ok: true, reason: "already" };
  const d = await loadOrder(sb, orderId);
  if (!d) return { ok: false, reason: "missing" };
  const head = d.o.status === "paid" ? "\n\nℹ️ Đơn đã được duyệt tự động (mã giảm 100%)." : "";
  await sendAdmins(c, orderText(d.o, d.p, head), orderKb(d.o));
  return { ok: true };
}

/** Báo một đơn vừa được xác nhận tự động (webhook ngân hàng). */
export async function notifyOrderEvent(sb: SupabaseClient, orderId: string, note: string) {
  const c = await tgConfig(sb);
  if (!tgReady(c) || !c.orders) return;
  const d = await loadOrder(sb, orderId);
  if (d) await sendAdmins(c, orderText(d.o, d.p, `\n\n${note}`), orderKb(d.o));
}

/* ---------------- thẻ tài khoản ---------------- */
async function loadProfile(sb: SupabaseClient, id: string) {
  const { data } = await sb.from("profiles").select("id,email,created_at,plan,plan_expires_at,locked").eq("id", id).maybeSingle();
  if (!data) return null;
  const { count } = await sb.from("invitations").select("id", { count: "exact", head: true }).eq("owner", id);
  return { p: data as Profile, invitations: count || 0 };
}
function userText(p: Profile, invitations: number, extra = "") {
  const cur = activePlan(p);
  return [
    `👤 <b>Tài khoản mới</b> · ${esc(SITE.name)}`,
    `Email: <b>${esc(p.email || "—")}</b>`,
    `Đăng ký lúc: ${esc(when(p.created_at))}`,
    `Gói: ${esc(PLAN_LABEL[cur])}${cur !== "free" ? (p.plan_expires_at ? ` đến ${esc(day(p.plan_expires_at))}` : " vĩnh viễn") : ""} · ${invitations} thiệp`,
    `Trạng thái: <b>${p.locked ? "🔒 Đã khoá" : "🟢 Đang hoạt động"}</b>`,
  ].join("\n") + extra;
}
const userKb = (p: Profile): Kb => ({
  inline_keyboard: [[p.locked ? { text: "🔓 Mở khoá", callback_data: `u:unlock:${p.id}` } : { text: "🔒 Khoá tài khoản", callback_data: `u:lock:${p.id}` }],
    [{ text: "Mở trang Người dùng", url: `${siteBase()}/quan-tri/nguoi-dung` }]],
});

/** Báo tài khoản mới (mỗi tài khoản một lần). */
export async function notifySignup(sb: SupabaseClient, userId: string) {
  const c = await tgConfig(sb);
  if (!tgReady(c) || !c.signup) return { ok: false, reason: "off" };
  const { data: claimed } = await sb.from("profiles").update({ tg_notified_at: new Date().toISOString() }).eq("id", userId).is("tg_notified_at", null).select("id");
  if (!claimed?.length) return { ok: true, reason: "already" };
  const d = await loadProfile(sb, userId);
  if (!d) return { ok: false, reason: "missing" };
  // Tài khoản cũ (có từ trước khi bật Telegram) lần đầu đăng nhập lại: chỉ đánh dấu, không báo là "tài khoản mới".
  if (Date.now() - +new Date(d.p.created_at) > 2 * 864e5) return { ok: true, reason: "old" };
  await sendAdmins(c, userText(d.p, d.invitations), userKb(d.p));
  return { ok: true };
}

/* ---------------- xử lý tin nhắn & nút bấm từ Telegram ---------------- */
interface TgUpdate {
  message?: { chat: { id: number; type: string; title?: string; first_name?: string; username?: string }; text?: string };
  callback_query?: { id: string; from: { first_name?: string; username?: string }; data?: string; message?: { chat: { id: number }; message_id: number } };
}

export async function handleUpdate(sb: SupabaseClient, c: TgConfig, u: TgUpdate) {
  const m = u.message;
  if (m?.text && /^\/(start|id)\b/.test(m.text)) {
    const id = String(m.chat.id);
    const title = m.chat.title || [m.chat.first_name, m.chat.username && `@${m.chat.username}`].filter(Boolean).join(" ") || id;
    const allowed = c.chats.includes(id);
    await tgCall(c.token, "sendMessage", {
      chat_id: m.chat.id, parse_mode: "HTML",
      text: allowed ? `✅ Chat này đang nhận thông báo của ${esc(SITE.name)}.` : `Chat ID của bạn: <code>${id}</code>\nVào trang quản trị → Telegram, chọn chat này rồi bấm Lưu.`,
    }).catch(() => null);
    if (!allowed) await saveTgConfig(sb, { seen: [{ id, title, at: new Date().toISOString() }, ...c.seen.filter((s) => s.id !== id)].slice(0, 10) });
    return;
  }

  const q = u.callback_query;
  if (!q?.data || !q.message) return;
  const answer = (text: string, alert = false) => tgCall(c.token, "answerCallbackQuery", { callback_query_id: q.id, text, show_alert: alert }).catch(() => null);
  if (!c.chats.includes(String(q.message.chat.id))) return answer("Chat này không có quyền thao tác.", true);
  const edit = (text: string, kb: Kb) => tgCall(c.token, "editMessageText", {
    chat_id: q.message!.chat.id, message_id: q.message!.message_id, text, parse_mode: "HTML", disable_web_page_preview: true, reply_markup: kb,
  }).catch(() => null);
  const who = q.from.username ? `@${q.from.username}` : q.from.first_name || "quản trị viên";
  const [kind, action, id] = q.data.split(":");

  if (kind === "o") {
    let d = await loadOrder(sb, id);
    if (!d) return answer("Không tìm thấy đơn.", true);
    const { o } = d;
    if (action === "ok" || action === "no") {
      if (o.status === "paid") { await edit(orderText(o, d.p), orderKb(o)); return answer("Đơn đã được duyệt trước đó."); }
      if (action === "no" && o.status !== "pending") { await edit(orderText(o, d.p), orderKb(o)); return answer("Đơn không còn chờ."); }
      const confirmText = action === "ok"
        ? `\n\n⚠️ Xác nhận đã nhận <b>${esc(fmtVnd(o.amount))}</b> với nội dung <code>${esc(o.code)}</code>? Tài khoản sẽ lên gói ${esc(PLAN_LABEL[o.plan])}.`
        : "\n\n⚠️ Từ chối đơn này? Khách sẽ nhận email báo chưa xác nhận được thanh toán.";
      await edit(orderText(o, d.p, confirmText), { inline_keyboard: [[
        { text: action === "ok" ? "✔️ Đúng, duyệt" : "✔️ Đúng, từ chối", callback_data: `o:${action}c:${o.id}` },
        { text: "↩️ Quay lại", callback_data: `o:back:${o.id}` },
      ]] });
      return answer("Bấm xác nhận để hoàn tất.");
    }
    if (action === "okc") {
      if (o.status !== "paid") {
        const { error } = await sb.rpc("mark_order_paid", { p_order: o.id });
        if (error) return answer(`Lỗi: ${error.message}`, true);
        await sb.from("orders").update({ note: `${o.note ? o.note + " " : ""}Duyệt qua Telegram bởi ${who}.` }).eq("id", o.id);
        const mail = await sendOrderEmail(sb, o.id, "order_paid").catch((e: Error) => ({ ok: false, error: e.message }));
        d = await loadOrder(sb, o.id);
        await edit(orderText(d!.o, d!.p, `\n\n✅ Đã duyệt bởi ${esc(who)}. ${mail.ok ? "Đã gửi email cho khách." : "Chưa gửi email (" + esc((mail as { error?: string }).error || "") + ")."}`), orderKb(d!.o));
      } else await edit(orderText(o, d.p), orderKb(o));
      return answer("Đã duyệt, tài khoản đã lên gói.");
    }
    if (action === "noc") {
      if (o.status === "pending") {
        await sb.from("orders").update({ status: "failed", note: `${o.note ? o.note + " " : ""}Từ chối qua Telegram bởi ${who}.` }).eq("id", o.id).eq("status", "pending");
        await sendOrderEmail(sb, o.id, "order_failed").catch(() => null);
      }
      d = await loadOrder(sb, o.id);
      await edit(orderText(d!.o, d!.p, `\n\n❌ Đã từ chối bởi ${esc(who)}.`), orderKb(d!.o));
      return answer("Đã từ chối đơn.");
    }
    await edit(orderText(o, d.p), orderKb(o));
    return answer("");
  }

  if (kind === "u") {
    let d = await loadProfile(sb, id);
    if (!d) return answer("Không tìm thấy tài khoản.", true);
    if (action === "lock" || action === "unlock") {
      await edit(userText(d.p, d.invitations, action === "lock"
        ? "\n\n⚠️ Khoá tài khoản này? Thiệp của tài khoản sẽ không hiện với khách, chủ tài khoản không sửa thiệp hay mua gói được."
        : "\n\n⚠️ Mở khoá tài khoản này?"), { inline_keyboard: [[
        { text: action === "lock" ? "✔️ Đúng, khoá" : "✔️ Đúng, mở khoá", callback_data: `u:${action}c:${id}` },
        { text: "↩️ Quay lại", callback_data: `u:back:${id}` },
      ]] });
      return answer("Bấm xác nhận để hoàn tất.");
    }
    if (action === "lockc" || action === "unlockc") {
      const locked = action === "lockc";
      const { error } = await sb.from("profiles").update({ locked }).eq("id", id);
      if (error) return answer(`Lỗi: ${error.message}`, true);
      d = await loadProfile(sb, id);
      await edit(userText(d!.p, d!.invitations, `\n\n${locked ? "🔒 Đã khoá" : "🔓 Đã mở khoá"} bởi ${esc(who)}.`), userKb(d!.p));
      return answer(locked ? "Đã khoá tài khoản." : "Đã mở khoá tài khoản.");
    }
    await edit(userText(d.p, d.invitations), userKb(d.p));
    return answer("");
  }
  return answer("");
}
