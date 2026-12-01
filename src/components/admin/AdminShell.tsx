"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeftRight, CreditCard, Crown, ExternalLink, FileHeart, Globe, Image as ImageIcon, Landmark, LayoutGrid, Mail, Menu, Send, TicketPercent, Users, X } from "lucide-react";
import { getApi } from "@/lib/data";
import { demoAdminEmails } from "@/lib/plans";
import { useAuth } from "@/components/site/AuthProvider";
import { Logo } from "@/components/site/Logo";

const GROUPS: { title: string; items: { href: string; label: string; icon: typeof Users }[] }[] = [
  { title: "", items: [{ href: "/quan-tri", label: "Tổng quan", icon: LayoutGrid }] },
  { title: "Người dùng", items: [{ href: "/quan-tri/nguoi-dung", label: "Người dùng", icon: Users }, { href: "/quan-tri/doi-goi", label: "Đổi gói thủ công", icon: ArrowLeftRight }] },
  { title: "Kinh doanh", items: [{ href: "/quan-tri/thanh-toan", label: "Thanh toán", icon: CreditCard }, { href: "/quan-tri/goi", label: "Tính năng & gói", icon: Crown }, { href: "/quan-tri/khuyen-mai", label: "Mã khuyến mãi", icon: TicketPercent }] },
  { title: "Nội dung", items: [{ href: "/quan-tri/mau-thiep", label: "Mẫu thiệp", icon: FileHeart }, { href: "/quan-tri/website", label: "Website", icon: Globe }, { href: "/quan-tri/poster", label: "Poster", icon: ImageIcon }] },
  { title: "Hệ thống", items: [{ href: "/quan-tri/telegram", label: "Telegram", icon: Send }, { href: "/quan-tri/email", label: "Email", icon: Mail }, { href: "/quan-tri/cai-dat", label: "Tài khoản nhận tiền", icon: Landmark }] },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, ready, mode } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [ok, setOk] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!ready) return;
    if (!user) { if (mode !== "demo") router.replace(`/dang-nhap?tiep=${encodeURIComponent(path)}`); return; }
    getApi().isAdmin().then(setOk).catch(() => setOk(false));
  }, [ready, user, router, path, mode]);
  useEffect(() => setOpen(false), [path]);

  // Chế độ demo: cho vào nhanh bằng tài khoản quản trị demo (dữ liệu chỉ nằm trong trình duyệt này).
  const demoEnter = async () => {
    const api = getApi();
    await api.signOut();
    await api.signIn(demoAdminEmails()[0], "demo");
    setOk(null);
    setOk(await api.isAdmin());
  };
  // Đăng nhập nhầm email: đăng xuất rồi về trang đăng nhập, xong quay lại đây.
  const switchAccount = async () => {
    await getApi().signOut();
    router.replace(`/dang-nhap?tiep=${encodeURIComponent(path)}`);
  };
  if (ready && !user && mode === "demo")
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="font-display text-3xl font-bold">Trang quản trị</h1>
        <p className="muted max-w-md text-sm">Website đang chạy ở chế độ demo (chưa nối Supabase).</p>
        <button className="btn btn-primary" onClick={demoEnter}>Vào quản trị bằng tài khoản demo</button>
        <Link href="/dang-nhap?tiep=%2Fquan-tri" className="btn btn-sm btn-ghost">Đăng nhập bằng email khác</Link>
      </div>
    );
  if (!ready || !user || ok === null) return <div className="grid min-h-screen place-items-center muted">Đang kiểm tra quyền…</div>;
  if (!ok)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="font-display text-3xl font-bold">Không có quyền quản trị</h1>
        <p className="muted max-w-md text-sm">
          Tài khoản {user.email} chưa được cấp quyền.{" "}
          {mode === "demo" ? "Ở chế độ demo, đăng nhập bằng email quản trị (mặc định admin@thiepmungonline.local, hoặc đặt NEXT_PUBLIC_ADMIN_EMAILS)." : "Thêm tài khoản vào bảng admins trong Supabase (xem README)."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {mode === "demo" && <button className="btn btn-primary" onClick={demoEnter}>Chuyển sang tài khoản quản trị demo</button>}
          <button className="btn" onClick={switchAccount}>Đăng xuất & đăng nhập email khác</button>
          <Link href="/" className="btn">Về trang chủ</Link>
        </div>
      </div>
    );

  const isOn = (href: string) => (href === "/quan-tri" ? path === href : path.startsWith(href));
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
    </nav>
  );
  return (
    <div className="adm min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="adm-side hidden lg:block">
        <div className="flex items-center gap-2 px-5 pt-5"><Logo /><span className="adm-badge">Admin</span></div>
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
