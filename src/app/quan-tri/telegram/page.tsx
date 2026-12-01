"use client";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Circle, Loader2, Plug, RefreshCw, Save, Send } from "lucide-react";
import { getApi } from "@/lib/data";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useAuth } from "@/components/site/AuthProvider";
import { useToast } from "@/components/site/Toast";

interface Info {
  ok: boolean; error?: string; hasToken: boolean; tokenHint: string; bot: string;
  webhook: { url: string; pending: number; lastError: string } | null; expectedUrl: string;
  chats: string[]; seen: { id: string; title: string; at: string }[]; signup: boolean; orders: boolean;
}

async function call(method: "GET" | "POST", body?: unknown) {
  const token = await getApi().accessToken();
  const r = await fetch("/api/telegram/admin", {
    method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token || ""}` }, body: body ? JSON.stringify(body) : undefined,
  });
  const d = await r.json().catch(() => ({ ok: false, error: `Lỗi ${r.status}` }));
  if (!d.ok) throw new Error(d.error || `Lỗi ${r.status}`);
  return d;
}

export default function Page() {
  const { mode } = useAuth();
  const toast = useToast();
  const [info, setInfo] = useState<Info | null>(null);
  const [err, setErr] = useState("");
  const [token, setToken] = useState("");
  const [chats, setChats] = useState("");
  const [signup, setSignup] = useState(true);
  const [orders, setOrders] = useState(true);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      const d = (await call("GET")) as Info;
      setInfo(d); setErr("");
      setChats(d.chats.join("\n")); setSignup(d.signup); setOrders(d.orders);
    } catch (e) { setErr((e as Error).message); }
  }, []);
  useEffect(() => { if (mode === "supabase") load(); }, [mode, load]);

  const run = async (name: string, body: unknown, ok: string) => {
    setBusy(name);
    try { await call("POST", body); toast(ok); if (name === "save") setToken(""); await load(); }
    catch (e) { toast((e as Error).message); }
    setBusy("");
  };
  const chatList = chats.split(/[\s,]+/).filter(Boolean);
  const addChat = (id: string) => setChats([...new Set([...chatList, id])].join("\n"));
  const connected = !!info?.webhook?.url && info.webhook.url === info.expectedUrl;

  const Step = ({ done, children }: { done: boolean; children: React.ReactNode }) => (
    <li className="flex gap-2.5">{done ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" style={{ color: "#1f9d5a" }} /> : <Circle size={18} className="mt-0.5 shrink-0" style={{ color: "var(--muted)" }} />}<div>{children}</div></li>
  );

  return (
    <>
      <AdminTitle group="Hệ thống" title="Telegram" desc="Nhận tin báo ngay trên điện thoại khi có tài khoản mới hoặc đơn nâng gói mới. Duyệt đơn (tài khoản khách tự lên gói, không cần key) và khoá tài khoản rác bằng nút bấm trong tin nhắn; mỗi thao tác phải xác nhận thêm một lần." />
      {mode === "demo" ? (
        <div className="card p-5 text-sm">Tính năng này cần nối Supabase và máy chủ (Vercel). Ở chế độ demo, hãy duyệt đơn trong trang Thanh toán.</div>
      ) : err && !info ? (
        <div className="card p-5 text-sm"><b>Chưa dùng được:</b> {err}</div>
      ) : !info ? <p className="muted">Đang tải…</p> : (
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-6">
            <section className="card flex flex-col gap-4 p-5">
              <h2 className="font-semibold">1. Bot Telegram</h2>
              <p className="muted text-sm">Mở Telegram, nhắn <b>@BotFather</b> lệnh <code>/newbot</code>, đặt tên, rồi dán bot token vào đây.</p>
              {info.hasToken && <p className="text-sm">Đang dùng bot <b>{info.bot ? `@${info.bot}` : "(không kiểm tra được)"}</b> · token <code>{info.tokenHint}</code></p>}
              {info.error && <p className="text-sm" style={{ color: "#c0392b" }}>{info.error}</p>}
              <label className="label">{info.hasToken ? "Đổi bot token (để trống nếu giữ nguyên)" : "Bot token"}
                <input className="input font-mono text-sm" value={token} onChange={(e) => setToken(e.target.value.trim())} placeholder="123456789:AAH..." autoComplete="off" spellCheck={false} />
              </label>
            </section>

            <section className="card flex flex-col gap-4 p-5">
              <h2 className="font-semibold">2. Chat nhận thông báo</h2>
              <p className="muted text-sm">Mở bot vừa tạo và bấm <b>Start</b> (hoặc thêm bot vào nhóm rồi nhắn <code>/start</code>). Bot sẽ trả lời chat ID; chat đó cũng hiện ở danh sách bên dưới để chọn nhanh. Chỉ các chat ở đây mới bấm được nút Duyệt / Khoá.</p>
              {info.seen.filter((s) => !chatList.includes(s.id)).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {info.seen.filter((s) => !chatList.includes(s.id)).map((s) => (
                    <button key={s.id} className="btn btn-sm" onClick={() => addChat(s.id)}>+ {s.title} <span className="muted">({s.id})</span></button>
                  ))}
                </div>
              )}
              <label className="label">Chat ID (mỗi dòng một chat)
                <textarea className="input min-h-[80px] font-mono text-sm" value={chats} onChange={(e) => setChats(e.target.value)} placeholder="123456789" />
              </label>
              <div className="flex flex-col gap-2 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={orders} onChange={(e) => setOrders(e.target.checked)} />Báo đơn nâng gói mới (nút Duyệt / Từ chối)</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={signup} onChange={(e) => setSignup(e.target.checked)} />Báo tài khoản mới đăng ký (nút Khoá)</label>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary" disabled={busy !== ""} onClick={() => run("save", { action: "save", token, chats: chatList, signup, orders }, "Đã lưu")}>
                  {busy === "save" ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu
                </button>
                <button className="btn" disabled={busy !== "" || !info.hasToken} onClick={() => load()}><RefreshCw size={16} /> Làm mới danh sách chat</button>
              </div>
            </section>

            <section className="card flex flex-col gap-4 p-5">
              <h2 className="font-semibold">3. Kết nối nút bấm</h2>
              <p className="muted text-sm">Đăng ký địa chỉ để Telegram gửi lệnh bấm nút về website. Cần website đã chạy trên tên miền https (ví dụ Vercel).</p>
              <p className="text-sm">Địa chỉ: <code className="break-all">{info.expectedUrl}</code></p>
              {info.webhook?.url && !connected && <p className="text-sm" style={{ color: "#a86d00" }}>Bot đang trỏ tới địa chỉ khác: <code className="break-all">{info.webhook.url}</code>. Bấm Kết nối để cập nhật.</p>}
              {info.webhook?.lastError && <p className="text-sm" style={{ color: "#c0392b" }}>Lỗi gần nhất từ Telegram: {info.webhook.lastError}</p>}
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary" disabled={busy !== "" || !info.hasToken} onClick={() => run("connect", { action: "connect" }, "Đã kết nối webhook")}>
                  {busy === "connect" ? <Loader2 size={16} className="animate-spin" /> : <Plug size={16} />} {connected ? "Kết nối lại" : "Kết nối"}
                </button>
                <button className="btn" disabled={busy !== "" || !info.chats.length} onClick={() => run("test", { action: "test" }, "Đã gửi tin thử")}>
                  {busy === "test" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Gửi tin thử
                </button>
                {info.hasToken && <button className="btn btn-ghost" disabled={busy !== ""} onClick={() => confirm("Gỡ bot khỏi website?") && run("forget", { action: "forget" }, "Đã gỡ bot")}>Gỡ bot</button>}
              </div>
            </section>
          </div>

          <aside className="card h-fit p-5 text-sm">
            <h2 className="font-semibold">Tình trạng</h2>
            <ul className="mt-3 flex flex-col gap-2.5">
              <Step done={info.hasToken && !!info.bot}>Bot token hợp lệ</Step>
              <Step done={info.chats.length > 0}>Có chat nhận thông báo ({info.chats.length})</Step>
              <Step done={connected}>Đã kết nối nút bấm (webhook)</Step>
            </ul>
            <h3 className="mt-6 font-semibold">Cách hoạt động</h3>
            <ul className="muted mt-2 list-disc space-y-1.5 pl-5">
              <li>Khách tạo đơn → bot nhắn mã đơn, email, gói, số tiền kèm nút <b>✅ Duyệt</b> và <b>❌ Từ chối</b>.</li>
              <li>Bấm Duyệt → bấm xác nhận → <b>tài khoản của khách lên gói ngay</b> (mọi thiệp được mở tính năng), khách nhận email, tin nhắn tự cập nhật kết quả.</li>
              <li>Có tài khoản mới → bot báo email và thời gian, kèm nút <b>🔒 Khoá</b> để chặn tài khoản rác.</li>
              <li>Nếu đã bật SePay/Casso, đơn tự duyệt khi tiền về và bot chỉ báo kết quả.</li>
            </ul>
          </aside>
        </div>
      )}
    </>
  );
}
