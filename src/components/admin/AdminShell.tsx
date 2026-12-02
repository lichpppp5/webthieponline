"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeftRight, CreditCard, Crown, ExternalLink, FileHeart, Globe, Image as ImageIcon, Landmark, LayoutGrid, LogOut, Mail, Menu, Send, TicketPercent, Users, X, MessageSquareHeart, Music2 } from "lucide-react";
import { getApi } from "@/lib/data";
import type { AdminGate } from "@/lib/data/api";
import { AdminLogin, MfaSetup, MfaVerify, NotAdmin } from "./AdminGate";
import { useAuth } from "@/components/site/AuthProvider";
import { Logo } from "@/components/site/Logo";

/** Tự đăng xuất sau bao lâu không thao tác. */
const IDLE_MS = 30 * 60_000;

const GROUPS: { title: string; items: { href: string; label: string; icon: typeof Users }[] }[] = [
  { title: "", items: [{ href: "/admin-ad", label: "Tổng quan", icon: LayoutGrid }] },
  { title: "Người dùng", items: [{ href: "/admin-ad/nguoi-dung", label: "Người dùng", icon: Users }, { href: "/admin-ad/doi-goi", label: "Đổi gói thủ công", icon: ArrowLeftRight }] },
  { title: "Kinh doanh", items: [{ href: "/admin-ad/thanh-toan", label: "Thanh toán", icon: CreditCard }, { href: "/admin-ad/goi", label: "Tính năng & gói", icon: Crown }, { href: "/admin-ad/khuyen-mai", label: "Mã khuyến mãi", icon: TicketPercent }] },
  { title: "Nội dung", items: [{ href: "/admin-ad/mau-thiep", label: "Mẫu thiệp", icon: FileHeart }, { href: "/admin-ad/website", label: "Website", icon: Globe }, { href: "/admin-ad/poster", label: "Poster", icon: ImageIcon }, { href: "/admin-ad/danh-gia", label: "Đánh giá & góp ý", icon: MessageSquareHeart }, { href: "/admin-ad/nhac", label: "Nhạc nền & kho nhạc", icon: Music2 }] },
  { title: "Hệ thống", items: [{ href: "/admin-ad/telegram", label: "Telegram", icon: Send }, { href: "/admin-ad/email", label: "Email", icon: Mail }, { href: "/admin-ad/cai-dat", label: "Tài khoản nhận tiền", icon: Landmark }] },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const path = usePathname();
  const [gate, setGate] = useState<AdminGate | null>(null);
  const [check, setCheck] = useState(0);
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  useEffect(() => {
    if (!ready || loggingIn) return;
    if (!user) { setGate(null); return; }
    setGate(null);
    getApi().adminGate().then(setGate).catch(() => setGate({ member: false, mfa: "ok" }));
  }, [ready, user, check, loggingIn]);
  useEffect(() => setOpen(false), [path]);
  const signOut = async (msg = "") => { await getApi().signOut(); setGate(null); setNotice(msg); };

  // Tự đăng xuất khi không thao tác 30 phút (máy dùng chung, quên tắt trình duyệt…).
  const inside = !!user && gate?.member && gate.mfa === "ok";
  useEffect(() => {
    if (!inside) return;
    let last = Date.now();
    const bump = () => { last = Date.now(); };
    const evs = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const iv = setInterval(() => { if (Date.now() - last > IDLE_MS) signOut("Phiên quản trị đã kết thúc vì không thao tác 30 phút. Hãy đăng nhập lại."); }, 20_000);
    return () => { evs.forEach((e) => window.removeEventListener(e, bump)); clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inside]);

  const login = <AdminLogin notice={notice} onBusy={setLoggingIn} onDone={() => { setNotice(""); setCheck((x) => x + 1); }} />;
  if (ready && (loggingIn || !user)) return login;
  if (!ready || !gate) return <div className="grid min-h-screen place-items-center muted">Đang kiểm tra quyền…</div>;
  if (!user) return login;
  if (!gate!.member) return <NotAdmin email={user.email} onSignOut={() => signOut()} />;
  if (gate!.mfa === "setup") return <MfaSetup onDone={() => setCheck((x) => x + 1)} onSignOut={() => signOut()} />;
  if (gate!.mfa === "verify") return <MfaVerify factorId={gate!.factorId!} onDone={() => setCheck((x) => x + 1)} onSignOut={() => signOut()} />;

  const isOn = (href: string) => (href === "/admin-ad" ? path === href : path.startsWith(href));
  const nav = (
    <nav className="flex flex-col gap-5 px-3 py-4">
      {GROUPS.map((g) => (
        <div key={g.title || "home"} className="flex flex-col gap-0.5">
          {g.title && <p className="adm-group">{g.title}</p>}
          {g.items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`adm-link${isOn(href) ? " on" : ""}`} aria-current={isOn(href) ? "page" : undefined}><Icon size={17} /> {label}</Link>
          ))}
        </div>
      ))}
      <Link href="/" className="adm-link mt-2" target="_blank"><ExternalLink size={17} /> Xem website</Link>
      <button type="button" className="adm-link adm-out" onClick={() => signOut("Đã đăng xuất khỏi trang quản trị.")}><LogOut size={17} /><span className="flex min-w-0 flex-col"><span>Đăng xuất</span><small className="truncate">{user.email}</small></span></button>
    </nav>
  );
  return (
    <div className="adm min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="adm-side hidden lg:block">
        <div className="flex flex-col items-start gap-2 px-5 pt-5"><Logo /><span className="adm-badge">Admin</span></div>
        {nav}
      </aside>
      <div className="adm-top flex items-center gap-3 px-4 py-3 lg:hidden">
        <button className="btn btn-sm" onClick={() => setOpen(true)} aria-label="Mở menu quản trị"><Menu size={18} /></button>
        <Logo /><span className="adm-badge">Admin</span>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-label="Menu quản trị">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="adm-side absolute inset-y-0 left-0 w-72 overflow-y-auto">
            <div className="flex items-center justify-between px-5 pt-5"><span className="adm-badge">Admin</span><button className="btn btn-sm btn-ghost" onClick={() => setOpen(false)} aria-label="Đóng"><X size={18} /></button></div>
            {nav}
          </aside>
        </div>
      )}
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

/** Tiêu đề trang quản trị: nhãn nhóm nhỏ + tiêu đề lớn + mô tả. */
export function AdminTitle({ group, title, desc, children }: { group: string; title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{group}</p>
        <h1 className="font-display mt-2 text-4xl font-medium">{title}</h1>
        {desc && <p className="muted mt-2 max-w-2xl text-[15px]">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, dot }: { label: string; value: string; sub?: string; dot?: string }) {
  return (
    <div className="card p-5">
      <p className="flex items-center gap-2 text-sm"><span className="h-2 w-2 rounded-full" style={{ background: dot || "var(--muted)" }} />{label}</p>
      <p className="font-display mt-2 text-3xl font-bold tabular-nums">{value}</p>
      {sub && <p className="muted mt-1 text-xs">{sub}</p>}
    </div>
  );
}
