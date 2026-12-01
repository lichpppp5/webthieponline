"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getApi } from "@/lib/data";
import { useAuth } from "./AuthProvider";

type Tab = "in" | "up" | "reset";

export function AuthForm() {
  const router = useRouter();
  const { user, mode } = useAuth();
  const [tab, setTab] = useState<Tab>("in");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const next = () => {
    const t = new URLSearchParams(window.location.search).get("tiep");
    return t && t.startsWith("/") ? t : "/bang-dieu-khien";
  };
  // Đã đăng nhập thì không tự chuyển trang nữa: hiện email đang dùng để có thể đổi sang email khác.
  const [justSigned, setJustSigned] = useState(false);
  useEffect(() => { if (user && justSigned) router.replace(next()); }, [user, justSigned, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      const api = getApi();
      if (tab === "in") { setJustSigned(true); await api.signIn(email, pw); router.replace(next()); }
      else if (tab === "up") {
        const r = await api.signUp(email, pw);
        if (r.needsConfirm) setMsg({ ok: true, text: "Đã gửi email xác nhận. Mở email và bấm vào link để kích hoạt tài khoản." });
        else { setJustSigned(true); router.replace(next()); }
      } else { await api.resetPassword(email); setMsg({ ok: true, text: "Đã gửi email đặt lại mật khẩu." }); }
    } catch (x) { setJustSigned(false); setMsg({ ok: false, text: (x as Error).message }); }
    setBusy(false);
  };
  const title = tab === "in" ? "Đăng nhập" : tab === "up" ? "Tạo tài khoản" : "Quên mật khẩu";
  if (user && !justSigned)
    return (
      <div className="card w-full max-w-md p-7 sm:p-9">
        <h1 className="font-display text-3xl font-bold">Bạn đang đăng nhập</h1>
        <p className="muted mt-2 text-sm">Tài khoản hiện tại: <b style={{ color: "var(--fg)" }}>{user.email}</b></p>
        <div className="mt-6 flex flex-col gap-2">
          <button className="btn btn-primary" onClick={() => router.replace(next())}>Tiếp tục với email này</button>
          <button className="btn" onClick={() => getApi().signOut()}>Đăng xuất để đăng nhập email khác</button>
        </div>
      </div>
    );
  return (
    <div className="card w-full max-w-md p-7 sm:p-9">
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="muted mt-1 text-sm">{tab === "up" ? "Miễn phí. Lưu thiệp và theo dõi khách mời ở một nơi." : tab === "in" ? "Chào mừng bạn quay lại." : "Nhập email, chúng tôi gửi link đặt lại mật khẩu."}</p>
      {mode === "demo" && <p className="mt-4 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--soft)" }}>Chế độ demo: nhập email bất kỳ, mật khẩu bất kỳ để vào thử.</p>}
      <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
        <label className="label" htmlFor="a-email">Email<input id="a-email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        {tab !== "reset" && (
          <label className="label" htmlFor="a-pw">Mật khẩu<input id="a-pw" type="password" required minLength={6} autoComplete={tab === "up" ? "new-password" : "current-password"} className="input" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        )}
        {msg && <p className="text-sm" style={{ color: msg.ok ? "#1f8a50" : "var(--accent)" }} role="status">{msg.text}</p>}
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? "Đang xử lý…" : title}</button>
      </form>
      <div className="muted mt-6 flex flex-wrap justify-between gap-2 text-sm">
        {tab !== "in" && <button className="underline" onClick={() => setTab("in")}>Đã có tài khoản? Đăng nhập</button>}
        {tab !== "up" && <button className="underline" onClick={() => setTab("up")}>Chưa có tài khoản? Đăng ký</button>}
        {tab === "in" && <button className="underline" onClick={() => setTab("reset")}>Quên mật khẩu</button>}
      </div>
    </div>
  );
}
