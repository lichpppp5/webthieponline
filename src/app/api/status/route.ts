// Cho trang quản trị biết những phần nào đã cấu hình (chỉ trả đúng/sai, không lộ giá trị).
import { emailConfigured, serviceClient, serviceConfigured } from "@/lib/server/email";
import { tgConfig, tgReady } from "@/lib/server/telegram";
import { adminOnly } from "@/lib/server/adminOnly";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const deny = await adminOnly(req);
  if (deny) return deny;
  let telegram = false;
  if (serviceConfigured()) {
    try { const c = await tgConfig(serviceClient()); telegram = tgReady(c) && !!c.secret; } catch {}
  }
  return Response.json({
    supabase: !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    server: serviceConfigured(),
    email: emailConfigured(),
    webhook: !!process.env.PAYMENT_WEBHOOK_KEY && serviceConfigured(),
    telegram,
    cron: !!process.env.CRON_SECRET,
    ga: !!process.env.NEXT_PUBLIC_GA_ID,
    siteUrl: !!process.env.NEXT_PUBLIC_SITE_URL,
  });
}
