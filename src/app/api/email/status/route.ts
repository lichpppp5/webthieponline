import { emailConfigured, serviceConfigured } from "@/lib/server/email";
import { adminOnly } from "@/lib/server/adminOnly";

export const dynamic = "force-dynamic";
/** Cho trang quản trị biết đã cấu hình gửi email chưa (không lộ giá trị khóa). */
export async function GET(req: Request) {
  const deny = await adminOnly(req);
  if (deny) return deny;
  return Response.json({ email: emailConfigured(), server: serviceConfigured() });
}
