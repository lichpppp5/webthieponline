// Trình duyệt gọi sau khi khách tạo đơn ({ kind: "order", id }) hoặc lần đầu đăng nhập ({ kind: "signup" }).
// Máy chủ kiểm tra quyền và chỉ báo mỗi đơn / mỗi tài khoản một lần.
import { callerFrom, serviceClient, serviceConfigured } from "@/lib/server/email";
import { notifyNewOrder, notifySignup } from "@/lib/server/telegram";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!serviceConfigured()) return Response.json({ ok: false, error: "Chưa cấu hình máy chủ" }, { status: 503 });
  const me = await callerFrom(req);
  if (!me) return Response.json({ ok: false, error: "Cần đăng nhập" }, { status: 401 });
  const { kind, id } = (await req.json().catch(() => ({}))) as { kind?: string; id?: string };
  const sb = serviceClient();
  try {
    if (kind === "signup") return Response.json(await notifySignup(sb, me.id));
    if (kind === "order" && id) {
      const { data: o } = await sb.from("orders").select("owner").eq("id", id).maybeSingle();
      if (!o || (o.owner !== me.id && !me.admin)) return Response.json({ ok: false, error: "Không có quyền" }, { status: 403 });
      return Response.json(await notifyNewOrder(sb, id));
    }
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
  return Response.json({ ok: false, error: "Yêu cầu không hợp lệ" }, { status: 400 });
}
