// Gửi email về một đơn: chủ đơn gọi sau khi tạo đơn (order_created); quản trị gọi sau khi duyệt / từ chối.
import type { EmailKind } from "@/lib/types";
import { callerFrom, sendOrderEmail, serviceClient, serviceConfigured } from "@/lib/server/email";

export const dynamic = "force-dynamic";
const KINDS: EmailKind[] = ["order_created", "order_paid", "order_failed"];

export async function POST(req: Request) {
  if (!serviceConfigured()) return Response.json({ ok: false, error: "Chưa cấu hình máy chủ" }, { status: 503 });
  const me = await callerFrom(req);
  if (!me) return Response.json({ ok: false, error: "Cần đăng nhập" }, { status: 401 });
  const { orderId, kind } = (await req.json().catch(() => ({}))) as { orderId?: string; kind?: EmailKind };
  if (!orderId || !kind || !KINDS.includes(kind)) return Response.json({ ok: false, error: "Thiếu thông tin" }, { status: 400 });
  const sb = serviceClient();
  const { data: o } = await sb.from("orders").select("owner,status").eq("id", orderId).maybeSingle();
  if (!o) return Response.json({ ok: false, error: "Không tìm thấy đơn" }, { status: 404 });
  // Chủ đơn chỉ được gửi email hướng dẫn thanh toán của chính mình; các loại khác chỉ quản trị viên.
  const allowed = me.admin || (kind === "order_created" && o.owner === me.id && o.status === "pending");
  if (!allowed) return Response.json({ ok: false, error: "Không có quyền" }, { status: 403 });
  const r = await sendOrderEmail(sb, orderId, kind);
  return Response.json(r, { status: r.ok ? 200 : 422 });
}
