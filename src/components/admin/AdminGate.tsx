"use client";
import { useEffect, useRef, useState } from "react";
import { KeyRound, Loader2, LockKeyhole, LogOut, ShieldCheck, Smartphone } from "lucide-react";
import { getApi } from "@/lib/data";
import { Logo } from "@/components/site/Logo";

/* Khoá tạm sau nhiều lần đăng nhập sai (trên trình duyệt này; Supabase còn giới hạn số lần ở máy chủ). */
const FAIL_KEY = "loimoi-admin-fail";
const MAX_FAIL = 5;
const LOCK_MS = 15 * 60_000;
type Fail = { n: number; until: number };
const readFail = (): Fail => { try { return JSON.parse(localStorage.getItem(FAIL_KEY) || "") as Fail; } catch { return { n: 0, until: 0 }; } };
const writeFail = (f: Fail) => { try { localStorage.setItem(FAIL_KEY, JSON.stringify(f)); } catch {} };

function Frame({ icon, title, desc, children }: { icon: React.ReactNode; title: string; desc?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="adm-gate">
      <div className="adm-gate-card">
        <div className="flex items-center justify-between"><Logo /><span className="adm-badge">Admin</span></div>
        <div className="adm-gate-ico">{icon}</div>
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        {desc && <p className="muted text-sm">{desc}</p>}
        {children}
      </div>
    </div>
  );
}

/** Đăng nhập quản trị: không có đăng ký / gợi ý email; báo lỗi chung chung để không lộ tài khoản nào là quản trị. */
/** onBusy: báo cho khung ngoài giữ nguyên form trong lúc đăng nhập (kể cả khi phiên tạm có người dùng rồi bị đăng xuất). */
export function AdminLogin({ notice, onDone, onBusy }: { notice?: string; onDone: () => void; onBusy?: (b: boolean) => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [fail, setFail] = useState<Fail>({ n: 0, until: 0 });
  useEffect(() => { setFail(readFail()); const iv = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(iv); }, []);
  const locked = fail.until > now;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked || busy) return;
    setBusy(true); setErr(""); onBusy?.(true);
    const api = getApi();
    try {
      await api.signIn(email.trim(), pw);
      const g = await api.adminGate();
      if (!g.member) { await api.signOut(); throw new Error("deny"); }
      writeFail({ n: 0, until: 0 });
      setPw("");
      onBusy?.(false);
      onDone();
    } catch {
      // Chậm lại một chút sau mỗi lần sai để khó dò mật khẩu.
      await new Promise((r) => setTimeout(r, 700));
      const n = readFail().n + 1;
      const f = n >= MAX_FAIL ? { n: 0, until: Date.now() + LOCK_MS } : { n, until: 0 };
      writeFail(f); setFail(f);
      setErr(f.until ? "Sai quá nhiều lần. Tạm khoá đăng nhập 15 phút." : `Email hoặc mật khẩu không đúng, hoặc tài khoản không có quyền quản trị. Còn ${MAX_FAIL - n} lần thử.`);
      onBusy?.(false);
    } finally { setBusy(false); }
  };
  const left = Math.max(0, Math.ceil((fail.until - now) / 1000));
  return (
    <Frame icon={<LockKeyhole size={22} />} title="Đăng nhập quản trị" desc="Khu vực dành riêng cho quản trị viên.">
      {notice && <p className="adm-gate-note">{notice}</p>}
      <form className="flex flex-col gap-3" onSubmit={submit} autoComplete="on">
        <label className="label">Email<input className="input" type="email" name="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={locked} /></label>
        <label className="label">Mật khẩu<input className="input" type="password" name="password" autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} disabled={locked} /></label>
        {err && <p className="adm-gate-err" role="alert">{err}</p>}
        <button className="btn btn-primary" disabled={busy || locked}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
          {locked ? `Thử lại sau ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Đăng nhập"}
        </button>
      </form>
    </Frame>
  );
}

/** Bật xác thực 2 lớp lần đầu: quét mã QR bằng Google Authenticator / Microsoft Authenticator / Authy rồi nhập mã 6 số. */
export function MfaSetup({ onDone, onSignOut }: { onDone: () => void; onSignOut: () => void }) {
  const [data, setData] = useState<{ factorId: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    getApi().mfaEnroll().then(setData).catch((e) => setErr((e as Error).message));
  }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setBusy(true); setErr("");
    try { await getApi().mfaVerify(data.factorId, code); onDone(); }
    catch (e2) { setErr((e2 as Error).message); setCode(""); }
    finally { setBusy(false); }
  };
  return (
    <Frame icon={<Smartphone size={22} />} title="Bật xác thực 2 lớp" desc="Bắt buộc với tài khoản quản trị. Sau khi bật, mỗi lần đăng nhập cần thêm mã 6 số trên điện thoại.">
      <ol className="adm-gate-steps">
        <li>Cài <b>Google Authenticator</b>, <b>Microsoft Authenticator</b> hoặc <b>Authy</b> trên điện thoại.</li>
        <li>Mở ứng dụng, chọn thêm tài khoản và quét mã QR dưới đây.</li>
        <li>Nhập mã 6 số ứng dụng hiện ra.</li>
      </ol>
      {!data && !err && <p className="muted flex items-center gap-2 text-sm"><Loader2 size={15} className="animate-spin" /> Đang tạo mã…</p>}
      {data && (
        <div className="flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={data.qr} alt="Mã QR xác thực 2 lớp" width={180} height={180} className="adm-gate-qr" />
          <p className="muted text-center text-xs">Không quét được? Nhập khoá này vào ứng dụng:<br /><code className="adm-gate-secret">{data.secret}</code></p>
        </div>
      )}
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <input className="input adm-gate-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} placeholder="123456" aria-label="Mã 6 số" value={code} onChange={(e) => setCode(e.target.value)} required disabled={!data} />
        {err && <p className="adm-gate-err" role="alert">{err}</p>}
        <button className="btn btn-primary" disabled={!data || busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />} Xác nhận & bật</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onSignOut}><LogOut size={14} /> Đăng xuất</button>
      </form>
    </Frame>
  );
}

/** Mỗi lần đăng nhập: nhập mã 6 số từ ứng dụng xác thực. */
export function MfaVerify({ factorId, onDone, onSignOut }: { factorId: string; onDone: () => void; onSignOut: () => void }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await getApi().mfaVerify(factorId, code); onDone(); }
    catch (e2) { setErr((e2 as Error).message); setCode(""); }
    finally { setBusy(false); }
  };
  return (
    <Frame icon={<ShieldCheck size={22} />} title="Xác thực 2 lớp" desc="Mở ứng dụng xác thực trên điện thoại và nhập mã 6 số đang hiện.">
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <input className="input adm-gate-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} placeholder="123456" aria-label="Mã 6 số" autoFocus value={code} onChange={(e) => setCode(e.target.value)} required />
        {err && <p className="adm-gate-err" role="alert">{err}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />} Xác nhận</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onSignOut}><LogOut size={14} /> Đăng xuất</button>
      </form>
    </Frame>
  );
}

/** Tài khoản đang đăng nhập không phải quản trị viên. */
export function NotAdmin({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  return (
    <Frame icon={<LockKeyhole size={22} />} title="Không có quyền truy cập" desc={<>Tài khoản <b>{email}</b> không có quyền vào khu vực này.</>}>
      <button className="btn btn-primary" onClick={onSignOut}><LogOut size={16} /> Đăng xuất để đăng nhập tài khoản quản trị</button>
    </Frame>
  );
}
