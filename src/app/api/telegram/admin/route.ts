// Trang /quan-tri/telegram: xem trạng thái, lưu bot token + chat, kết nối webhook, gửi thử.
// Bot token chỉ lưu trong bảng private_settings (chỉ quản trị viên và máy chủ đọc được) và không bao giờ trả nguyên về trình duyệt.
import { callerFrom, serviceClient, serviceConfigured } from "@/lib/server/email";
import { newSecret, saveTgConfig, sendAdmins, tgCall, tgConfig } from "@/lib/server/telegram";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const fail = (error: string, status = 400) => Response.json({ ok: false, error }, { status });
const hint = (t: string) => (t ? `${t.split(":")[0]}:…${t.slice(-4)}` : "");

function baseUrl(req: Request) {
  const env = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  if (env.startsWith("https://")) return env;
  const origin = new URL(req.url).origin;
  const fwd = req.headers.get("x-forwarded-host");
  return fwd ? `https://${fwd}` : origin;
}

async function guard(req: Request) {
  if (!serviceConfigured()) return { err: fail("Máy chủ chưa có SUPABASE_SERVICE_ROLE_KEY (xem README).", 503) };
  const me = await callerFrom(req);
  if (!me?.admin) return { err: fail("Chỉ quản trị viên", 403) };
  return { me };
}

export async function GET(req: Request) {
  const g = await guard(req);
  if (g.err) return g.err;
  const sb = serviceClient();
  const c = await tgConfig(sb);
  let bot = "", webhook: { url: string; pending: number; lastError: string } | null = null, error = "";
  if (c.token) {
    try {
      bot = (await tgCall<{ username: string }>(c.token, "getMe")).username;
      const w = await tgCall<{ url: string; pending_update_count: number; last_error_message?: string; last_error_date?: number }>(c.token, "getWebhookInfo");
      webhook = { url: w.url, pending: w.pending_update_count, lastError: w.last_error_message ? `${w.last_error_message} (${new Date((w.last_error_date || 0) * 1000).toLocaleString("vi-VN")})` : "" };
    } catch (e) { error = (e as Error).message; }
  }
  return Response.json({
    ok: true, hasToken: !!c.token, tokenHint: hint(c.token), bot, error, webhook,
    expectedUrl: `${baseUrl(req)}/api/telegram/webhook`,
    chats: c.chats, seen: c.seen, signup: c.signup, orders: c.orders,
  });
}

export async function POST(req: Request) {
  const g = await guard(req);
  if (g.err) return g.err;
  const sb = serviceClient();
  const body = (await req.json().catch(() => ({}))) as { action?: string; token?: string; chats?: string[]; signup?: boolean; orders?: boolean };
  try {
    if (body.action === "save") {
      const patch: Record<string, unknown> = {};
      if (typeof body.token === "string" && body.token.trim()) {
        const token = body.token.trim();
        if (!/^\d{5,}:[\w-]{20,}$/.test(token)) return fail("Bot token không đúng dạng (ví dụ 123456789:AAH...).");
        await tgCall(token, "getMe").catch(() => { throw new Error("Bot token không hợp lệ: Telegram từ chối."); });
        patch.token = token;
      }
      if (Array.isArray(body.chats)) patch.chats = [...new Set(body.chats.map((x) => String(x).trim()).filter((x) => /^-?\d{3,20}$/.test(x)))];
      if (typeof body.signup === "boolean") patch.signup = body.signup;
      if (typeof body.orders === "boolean") patch.orders = body.orders;
      await saveTgConfig(sb, patch);
      return Response.json({ ok: true });
    }
    const c = await tgConfig(sb);
    if (!c.token) return fail("Hãy nhập và lưu bot token trước.");
    if (body.action === "connect") {
      const url = `${baseUrl(req)}/api/telegram/webhook`;
      if (!url.startsWith("https://")) return fail("Telegram chỉ gọi được địa chỉ https. Hãy đưa website lên mạng (Vercel) và đặt NEXT_PUBLIC_SITE_URL.");
      const secret = c.secret || newSecret();
      if (!c.secret) await saveTgConfig(sb, { secret });
      await tgCall(c.token, "setWebhook", { url, secret_token: secret, allowed_updates: ["message", "callback_query"], max_connections: 10 });
      return Response.json({ ok: true, url });
    }
    if (body.action === "disconnect") {
      await tgCall(c.token, "deleteWebhook", {});
      return Response.json({ ok: true });
    }
    if (body.action === "test") {
      if (!c.chats.length) return fail("Chưa chọn chat nhận thông báo.");
      const n = await sendAdmins(c, `✅ <b>${SITE.name}</b>: thông báo qua Telegram đã hoạt động.\nGửi bởi ${g.me!.email}.`);
      return n ? Response.json({ ok: true, sent: n }) : fail("Không gửi được tin nào. Kiểm tra chat ID và đã bấm Start với bot chưa.");
    }
    if (body.action === "forget") {
      await saveTgConfig(sb, { token: "", secret: "" });
      await tgCall(c.token, "deleteWebhook", {}).catch(() => null);
      return Response.json({ ok: true });
    }
  } catch (e) {
    return fail((e as Error).message, 500);
  }
  return fail("Thao tác không hợp lệ");
}
