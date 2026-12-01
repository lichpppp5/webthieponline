// Webhook nhận biến động số dư từ SePay hoặc Casso để tự xác nhận đơn nâng gói.
// Cần biến môi trường (chỉ trên máy chủ, KHÔNG có tiền tố NEXT_PUBLIC_):
//   SUPABASE_SERVICE_ROLE_KEY  – Supabase > Project Settings > API > service_role
//   PAYMENT_WEBHOOK_KEY        – chuỗi bí mật tự đặt, dán vào phần cấu hình webhook của SePay/Casso
import { createClient } from "@supabase/supabase-js";
import { timingSafeEqual } from "node:crypto";
import { sendOrderEmail } from "@/lib/server/email";
import { notifyOrderEvent } from "@/lib/server/telegram";

export const dynamic = "force-dynamic";

interface Txn { id: string; content: string; amount: number; incoming: boolean }

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Lấy khóa bí mật từ các kiểu header mà SePay / Casso dùng. */
function keyFrom(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const m = auth.match(/^(?:Apikey|Bearer)\s+(.+)$/i);
  return (m?.[1] || req.headers.get("secure-token") || req.headers.get("x-api-key") || "").trim();
}

/** Chuẩn hóa dữ liệu: SePay gửi một giao dịch; Casso gửi { data: [...] }. */
function parse(body: Record<string, unknown>): { provider: string; txns: Txn[] } {
  if (Array.isArray(body.data)) {
    const txns = (body.data as Record<string, unknown>[]).map((d) => ({
      id: String(d.id ?? d.tid ?? ""), content: String(d.description ?? ""), amount: Number(d.amount) || 0, incoming: Number(d.amount) > 0,
    }));
    return { provider: "Casso", txns };
  }
  return {
    provider: "SePay",
    txns: [{ id: String(body.id ?? body.referenceCode ?? ""), content: String(body.content ?? body.description ?? ""), amount: Number(body.transferAmount) || 0, incoming: (body.transferType ?? "in") === "in" }],
  };
}

export async function POST(req: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_KEY || "";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!secret || !url || !service) return Response.json({ success: false, error: "Webhook chưa được cấu hình" }, { status: 503 });
  if (!same(keyFrom(req), secret)) return Response.json({ success: false, error: "Sai khóa" }, { status: 401 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ success: false, error: "JSON không hợp lệ" }, { status: 400 }); }

  const { provider, txns } = parse(body);
  const sb = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const results: Record<string, string> = {};
  for (const t of txns) {
    if (!t.incoming || !t.id) continue;
    const { data, error } = await sb.rpc("auto_confirm_payment", {
      p_event_id: `${provider}:${t.id}`, p_provider: provider, p_content: t.content, p_amount: Math.round(t.amount), p_payload: body,
    });
    if (error) return Response.json({ success: false, error: error.message }, { status: 500 });
    results[t.id] = String(data);
    if (data === "matched" || data === "amount_low") {
      const { data: ev } = await sb.from("payment_events").select("order_code").eq("id", `${provider}:${t.id}`).maybeSingle();
      const { data: o } = ev?.order_code ? await sb.from("orders").select("id").eq("code", ev.order_code).maybeSingle() : { data: null };
      if (o?.id) {
        // Báo khách qua email và báo quản trị qua Telegram; lỗi gửi không làm hỏng webhook.
        if (data === "matched") await sendOrderEmail(sb, o.id, "order_paid").catch(() => null);
        await notifyOrderEvent(sb, o.id, data === "matched"
          ? `💰 Tự xác nhận qua ${provider}: nhận ${t.amount.toLocaleString("vi-VN")}đ, tài khoản đã lên gói.`
          : `⚠️ ${provider} báo nhận ${t.amount.toLocaleString("vi-VN")}đ, THIẾU so với số tiền đơn. Kiểm tra rồi bấm Duyệt nếu đồng ý.`).catch(() => null);
      }
    }
  }
  return Response.json({ success: true, results });
}

export function GET() {
  return Response.json({ ok: true, hint: "Webhook thanh toán: gửi POST từ SePay hoặc Casso." });
}
