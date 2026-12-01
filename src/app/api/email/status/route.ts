import { emailConfigured, serviceConfigured } from "@/lib/server/email";

export const dynamic = "force-dynamic";
/** Cho trang quản trị biết đã cấu hình gửi email chưa (không lộ giá trị khóa). */
export function GET() {
  return Response.json({ email: emailConfigured(), server: serviceConfigured() });
}
