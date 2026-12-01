// Chạy mỗi ngày (vercel.json → crons): đưa tài khoản hết hạn gói về Miễn phí và đồng bộ gói cho thiệp.
// Vercel tự gửi "Authorization: Bearer <CRON_SECRET>" khi có biến môi trường CRON_SECRET.
import { serviceClient, serviceConfigured } from "@/lib/server/email";
import { sameSecret, sendAdmins, tgConfig } from "@/lib/server/telegram";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET || "";
  const got = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!secret || !sameSecret(got, secret)) return Response.json({ ok: false, error: "Sai khoá" }, { status: 401 });
  if (!serviceConfigured()) return Response.json({ ok: false, error: "Chưa cấu hình máy chủ" }, { status: 503 });
  const sb = serviceClient();
  const { data, error } = await sb.rpc("expire_account_plans");
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  const n = Number(data) || 0;
  if (n > 0) await sendAdmins(await tgConfig(sb), `⌛ ${n} tài khoản vừa hết hạn gói và đã về gói Miễn phí.`).catch(() => 0);
  return Response.json({ ok: true, expired: n });
}
