// Quản trị viên gửi thử một mẫu email với dữ liệu ví dụ.
import type { EmailKind } from "@/lib/types";
import { callerFrom, fill, loadSettings, orderVars, sendEmail, serviceClient, serviceConfigured } from "@/lib/server/email";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!serviceConfigured()) return Response.json({ ok: false, error: "Chưa cấu hình máy chủ" }, { status: 503 });
  const me = await callerFrom(req);
  if (!me?.admin) return Response.json({ ok: false, error: "Chỉ quản trị viên" }, { status: 403 });
  const { kind, to } = (await req.json().catch(() => ({}))) as { kind?: EmailKind; to?: string };
  const settings = await loadSettings(serviceClient());
  const tpl = kind && settings.emails[kind];
  if (!tpl) return Response.json({ ok: false, error: "Mẫu không hợp lệ" }, { status: 400 });
  const vars = orderVars({ email: to || me.email, code: "TOABC123", amount: 199000, plan: "premium", invitation_id: null, months: 24 }, settings, null);
  const r = await sendEmail(to || me.email, `[Thử] ${fill(tpl.subject, vars)}`, fill(tpl.body, vars));
  return Response.json(r, { status: r.ok ? 200 : 422 });
}
