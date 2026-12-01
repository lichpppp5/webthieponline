"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, LogOut, LayoutGrid, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";
import { useAuth } from "./AuthProvider";
import { getApi } from "@/lib/data";

const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/mau-thiep", label: "Mẫu thiệp" },
  { href: "/trinh-chieu", label: "Trình chiếu" },
  { href: "/huong-dan", label: "Hướng dẫn" },
  { href: "/bang-gia", label: "Bảng giá" },
];
const isOn = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

export function SiteHeader() {
  const path = usePathname();
  const router = useRouter();
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const [admin, setAdmin] = useState(false);
  useEffect(() => { if (user) getApi().isAdmin().then(setAdmin).catch(() => setAdmin(false)); else setAdmin(false); }, [user]);
  const out = async () => { await getApi().signOut(); router.push("/"); };
  return (
    <header className={`site-header sticky top-0 z-40 border-b backdrop-blur ${scrolled ? "scrolled" : ""}`} style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg) 85%, transparent)" }}>
      <div className="container-x flex h-16 items-center gap-6">
        <Logo />
        <nav className="nav-pills mx-auto hidden items-center gap-0.5 rounded-full border p-1 lg:flex" aria-label="Chính">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isOn(path, n.href) ? "page" : undefined} className={`nav-pill whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${isOn(path, n.href) ? "on" : "muted hover:text-[color:var(--fg)]"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 lg:ml-0 lg:flex">
          <ThemeToggle />
          {ready && user ? (
            <>
              {admin && <Link href="/quan-tri" className="btn btn-sm btn-ghost whitespace-nowrap" title="Quản trị"><ShieldCheck size={15} /><span className="hidden xl:inline">Quản trị</span></Link>}
              <Link href="/bang-dieu-khien" className="btn btn-sm whitespace-nowrap"><LayoutGrid size={15} /> Thiệp của tôi</Link>
              <button className="btn btn-sm btn-ghost whitespace-nowrap" onClick={out} title={`Đăng xuất (${user.email})`} aria-label="Đăng xuất"><LogOut size={15} /><span className="hidden xl:inline">Đăng xuất</span></button>
            </>
          ) : (
            <>
              <Link href="/dang-nhap" className="btn btn-sm btn-ghost">Đăng nhập</Link>
              <Link href="/mau-thiep" className="btn btn-sm btn-primary rounded-full px-4">Tạo thiệp</Link>
            </>
          )}
        </div>
        <div className="ml-auto lg:hidden"><ThemeToggle /></div>
        <button className="btn btn-sm lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Mở menu">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <div className="border-t lg:hidden" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
          <nav className="container-x flex flex-col gap-1 py-3" onClick={() => setOpen(false)}>
            {NAV.map((n) => <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2.5 font-medium">{n.label}</Link>)}
            <div className="mt-2 flex gap-2">
              {user ? (
                <>
                  {admin && <Link href="/quan-tri" className="btn">Quản trị</Link>}
                  <Link href="/bang-dieu-khien" className="btn flex-1">Thiệp của tôi</Link>
                  <button className="btn" onClick={out}>Đăng xuất</button>
                </>
              ) : (
                <>
                  <Link href="/dang-nhap" className="btn flex-1">Đăng nhập</Link>
                  <Link href="/mau-thiep" className="btn btn-primary flex-1">Tạo thiệp</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
