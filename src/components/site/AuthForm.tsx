"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getApi } from "@/lib/data";
import { safeNext } from "@/lib/safeNext";
import { useAuth } from "./AuthProvider";
import { GoogleOneTap } from "./GoogleOneTap";

type Tab = "in" | "up" | "reset";

export function AuthForm() {
  const router = useRouter();
  const { user, mode } = useAuth();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // Tab đi theo địa chỉ (?tab=dang-ky / ?tab=quen-mat-khau): bấm Đăng nhập / Đăng ký ở đầu trang khi đang ở trang này cũng chuyển đúng.
  const sp = useSearchParams();
  const tabOf = (v: string | null): Tab => (v === "dang-ky" ? "up" : v === "quen-mat-khau" ? "reset" : "in");
  const [tab, setTabState] = useState<Tab>(() => tabOf(sp.get("tab")));
  useEffect(() => { setTabState(tabOf(sp.get("tab"))); setMsg(null); }, [sp]);
  const setTab = (t: Tab) => {
    const q = new URLSearchParams(window.location.search);
    if (t === "in") q.delete("tab"); else q.set("tab", t === "up" ? "dang-ky" : "quen-mat-khau");
    const qs = q.toString();
    router.replace(`/dang-nhap${qs ? `?${qs}` : ""}`, { scroll: false });
    setTabState(t); setMsg(null);
  };
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [gBusy, setGBusy] = useState(false);
  const [gDemo, setGDemo] = useState<string | null>(null); // chế độ demo: ô nhập Gmail giả lập
  const next = () => {
    const t = new URLSearchParams(window.location.search).get("tiep");
    return safeNext(t);
  };
  // Đã đăng nhập thì không tự chuyển trang nữa: hiện email đang dùng để có thể đổi sang email khác.
  // Riêng khi vừa quay về từ Google (?google=1) thì chuyển thẳng tới trang cần đến.
  const [justSigned, setJustSigned] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("google") === "1") setJustSigned(true);
    // Google / Supabase trả lỗi qua địa chỉ (?error_description=… hoặc #error_description=…)
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const err = q.get("error_description") || h.get("error_description");
    if (err) { setJustSigned(false); setMsg({ ok: false, text: /denied|cancel/i.test(err) ? "Bạn đã huỷ đăng nhập Google." : `Đăng nhập Google chưa thành công: ${err}` }); }
  }, []);
  const google = async () => {
    const api = getApi();
    if (mode === "demo" && gDemo === null) { setGDemo(""); return; }
    setGBusy(true); setMsg(null);
    try {
      setJustSigned(true);
      await api.signInWithGoogle(next(), gDemo || undefined);
      if (mode === "demo") router.replace(next());
      // Supabase: trình duyệt đang chuyển sang trang Google, giữ nút ở trạng thái chờ.
    } catch (x) { setJustSigned(false); setGBusy(false); setMsg({ ok: false, text: (x as Error).message }); }
  };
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
      {tab !== "reset" && (
        <GoogleOneTap context={tab === "up" ? "signup" : "signin"} onSuccess={() => { setJustSigned(true); router.replace(next()); }}
          onError={(m) => setMsg({ ok: false, text: `Đăng nhập Google chưa thành công: ${m}` })} />
      )}
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="muted mt-1 text-sm">{tab === "up" ? "Miễn phí. Lưu thiệp và theo dõi khách mời ở một nơi." : tab === "in" ? "Chào mừng bạn quay lại." : "Nhập email, chúng tôi gửi link đặt lại mật khẩu."}</p>
      {mode === "demo" && <p className="mt-4 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--soft)" }}>Chế độ demo: nhập email bất kỳ, mật khẩu bất kỳ để vào thử.</p>}
      {tab !== "reset" && getApi().googleEnabled && (
        <div className="mt-6 flex flex-col gap-3">
          {gDemo !== null && (
            <label className="label" htmlFor="g-email">Gmail (giả lập Google ở chế độ demo)
              <input id="g-email" type="email" className="input" placeholder="ban@gmail.com" autoFocus value={gDemo} onChange={(e) => setGDemo(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); google(); } }} />
            </label>
          )}
          <button type="button" className="btn btn-lg btn-google" onClick={google} disabled={gBusy}>
            <GoogleG />{gBusy ? "Đang chuyển sang Google…" : tab === "up" ? "Đăng ký bằng Google" : "Tiếp tục với Google"}
          </button>
          <div className="auth-or"><span>hoặc dùng email</span></div>
        </div>
      )}
      <form onSubmit={submit} className={`${tab !== "reset" && getApi().googleEnabled ? "mt-3" : "mt-6"} flex flex-col gap-4`}>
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

/** Biểu tượng chữ G nhiều màu theo hướng dẫn nút "Sign in with Google". */
function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
