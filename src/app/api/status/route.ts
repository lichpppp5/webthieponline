// Cho trang quản trị biết những phần nào đã cấu hình (chỉ trả đúng/sai, không lộ giá trị).
import { emailConfigured, serviceConfigured } from "@/lib/server/email";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({
    supabase: !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    server: serviceConfigured(),
    email: emailConfigured(),
    webhook: !!process.env.PAYMENT_WEBHOOK_KEY && serviceConfigured(),
    ga: !!process.env.NEXT_PUBLIC_GA_ID,
    siteUrl: !!process.env.NEXT_PUBLIC_SITE_URL,
  });
}
