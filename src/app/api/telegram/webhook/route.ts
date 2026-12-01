// Telegram gọi vào đây mỗi khi có tin nhắn cho bot hoặc ai đó bấm nút trong tin báo đơn / tài khoản.
// Địa chỉ này được đăng ký tự động khi quản trị viên bấm “Kết nối” trong /quan-tri/telegram.
import { serviceClient, serviceConfigured } from "@/lib/server/email";
import { handleUpdate, sameSecret, tgConfig } from "@/lib/server/telegram";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!serviceConfigured()) return Response.json({ ok: false }, { status: 503 });
  const sb = serviceClient();
  const c = await tgConfig(sb);
  // Chỉ nhận yêu cầu có đúng chuỗi bí mật đã đăng ký với Telegram.
  if (!c.token || !sameSecret(req.headers.get("x-telegram-bot-api-secret-token") || "", c.secret)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const update = await req.json().catch(() => null);
  if (update) {
    try { await handleUpdate(sb, c, update); }
    catch (e) { console.warn("[telegram] update failed:", (e as Error).message); }
  }
  // Luôn trả 200 để Telegram không gửi lại cùng một cập nhật.
  return Response.json({ ok: true });
}

export function GET() {
  return Response.json({ ok: true, hint: "Webhook Telegram: chỉ nhận POST từ Telegram." });
}
