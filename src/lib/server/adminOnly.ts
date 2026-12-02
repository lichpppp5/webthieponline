// Chỉ quản trị viên (đã qua xác thực 2 lớp) mới xem được trạng thái cấu hình máy chủ.
// Chế độ demo (chưa nối Supabase) không có phiên đăng nhập máy chủ nên cho phép.
import { callerFrom } from "./email";

export async function adminOnly(req: Request): Promise<Response | null> {
  const supa = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!supa) return null;
  const me = await callerFrom(req).catch(() => null);
  return me?.admin ? null : Response.json({ ok: false, error: "Chỉ quản trị viên" }, { status: 403 });
}
