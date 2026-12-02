"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ChevronDown, Clapperboard, LayoutGrid, LogOut, Menu, ShieldCheck, X, LogIn, UserPlus } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";
import { useAuth } from "./AuthProvider";
import { TplCount } from "./TplCount";
import { getApi } from "@/lib/data";
import { CATEGORIES, SKINS, focusOf } from "@/lib/catalog";
import { photoImg, photoSrc } from "@/lib/photo";
import { CAT_SHOW } from "@/components/home/CategoryShowcase";

const NAV = [
  { href: "/tinh-nang", label: "Tính năng" },
  { href: "/bang-gia", label: "Bảng giá" },
  { href: "/huong-dan", label: "Hướng dẫn" },
  { href: "/lien-he", label: "Liên hệ" },
];
const isOn = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

function CatThumb({ id }: { id: keyof typeof CAT_SHOW }) {
  const s = CAT_SHOW[id];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photoSrc(s.photo)} alt="" className="h-full w-full" style={photoImg(focusOf(s.photo))} loading="lazy" />;
}

export function SiteHeader() {
  const path = usePathname();
  const router = useRouter();
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); setMega(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMega(false); setOpen(false); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const [admin, setAdmin] = useState(false);
  useEffect(() => { if (user) getApi().isAdmin().then(setAdmin).catch(() => setAdmin(false)); else setAdmin(false); }, [user]);
  const out = async () => { await getApi().signOut(); router.push("/"); };
  const hoverOpen = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setMega(true); };
  const hoverClose = () => { closeTimer.current = setTimeout(() => setMega(false), 160); };

  return (
    <header className={`site-header sticky top-0 z-40 border-b backdrop-blur ${scrolled ? "scrolled" : ""}`} style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg) 88%, transparent)" }}>
      <div className="container-x flex h-16 items-center gap-4">
        <Logo />
        <nav className="relative mx-auto hidden items-center gap-1 lg:flex" aria-label="Chính">
          <div onMouseEnter={hoverOpen} onMouseLeave={hoverClose} ref={megaRef}>
            <button className={`nav-link ${isOn(path, "/mau-thiep") || isOn(path, "/xem-mau") ? "on" : ""}`} aria-expanded={mega} aria-haspopup="true" onClick={() => setMega((v) => !v)}>
              Mẫu thiệp <ChevronDown size={15} className={`transition ${mega ? "rotate-180" : ""}`} />
            </button>
            {mega && (
              <div className="mega" role="menu">
                <div className="mega-col">
                  <p className="mega-h">Theo dịp</p>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map((c) => (
                      <Link key={c.id} href={`/mau-thiep?loai=${c.id}`} className="mega-cat" role="menuitem">
                        <span className="mega-cat-img"><CatThumb id={c.id} /></span>
                        <span className="flex flex-col"><b>{CAT_SHOW[c.id].title}</b><small className="muted"><TplCount cat={c.id} /> mẫu</small></span>
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="mega-col">
                  <p className="mega-h">Theo kiểu trang</p>
                  <ul className="flex flex-col">
                    {SKINS.filter(([k]) => k !== "soft").map(([k, v]) => (
                      <li key={k}><Link href={`/mau-thiep?kieu=${k}`} className="mega-link" role="menuitem">{v}</Link></li>
                    ))}
                  </ul>
                </div>
                <div className="mega-col mega-side">
                  <p className="mega-h">Công cụ</p>
                  <Link href="/trinh-chieu" className="mega-tool" role="menuitem">
                    <Clapperboard size={18} />
                    <span><b>Trình chiếu ảnh cưới</b><small className="muted block">Làm video slideshow MP4 từ ảnh của bạn</small></span>
                  </Link>
                  <Link href="/mau-thiep" className="btn btn-primary mt-auto w-full" role="menuitem">Xem tất cả <TplCount /> mẫu <ArrowRight size={15} /></Link>
                </div>
              </div>
            )}
          </div>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isOn(path, n.href) ? "page" : undefined} className={`nav-link ${isOn(path, n.href) ? "on" : ""}`}>{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 lg:ml-0 lg:flex">
          <ThemeToggle />
          {ready && user ? (
            <>
              {admin && <Link href="/admin-ad" className="btn btn-sm btn-ghost whitespace-nowrap" title="Quản trị"><ShieldCheck size={15} /><span className="hidden xl:inline">Quản trị</span></Link>}
              <Link href="/bang-dieu-khien" className="btn btn-sm whitespace-nowrap"><LayoutGrid size={15} /> Thiệp của tôi</Link>
              <button className="btn btn-sm btn-ghost whitespace-nowrap" onClick={out} title={`Đăng xuất (${user.email})`} aria-label="Đăng xuất"><LogOut size={15} /></button>
            </>
          ) : (
            <>
              <div className="auth-pair" role="group" aria-label="Tài khoản">
                <Link href="/dang-nhap" className="auth-in" aria-label="Đăng nhập" title="Đăng nhập"><LogIn size={15} aria-hidden="true" /><span className="auth-txt">Đăng nhập</span></Link>
                <Link href="/dang-nhap?tab=dang-ky" className="auth-up"><UserPlus size={15} aria-hidden="true" />Đăng ký</Link>
              </div>
            </>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2 lg:hidden">
          {ready && !user && <Link href="/dang-nhap" className="auth-in auth-in-sm" aria-label="Đăng nhập"><LogIn size={15} aria-hidden="true" /><span>Đăng nhập</span></Link>}
          <button className="btn btn-sm" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Mở menu"><Menu size={18} /></button>
        </div>
      </div>

      {open && createPortal(
        <div className="drawer lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="drawer-bg" onClick={() => setOpen(false)} />
          <div className="drawer-panel">
            <div className="flex items-center justify-between px-5 py-4">
              <Logo />
              <div className="flex items-center gap-2"><ThemeToggle /><button className="btn btn-sm" onClick={() => setOpen(false)} aria-label="Đóng menu"><X size={18} /></button></div>
            </div>
            <div className="flex flex-col gap-6 overflow-y-auto px-5 pb-8">
              <div>
                <p className="mega-h">Mẫu thiệp theo dịp</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {CATEGORIES.map((c) => (
                    <Link key={c.id} href={`/mau-thiep?loai=${c.id}`} className="drawer-cat">
                      <CatThumb id={c.id} />
                      <span><b>{CAT_SHOW[c.id].title}</b><small><TplCount cat={c.id} /> mẫu</small></span>
                    </Link>
                  ))}
                </div>
                <Link href="/mau-thiep" className="btn mt-3 w-full">Xem tất cả <TplCount /> mẫu <ArrowRight size={15} /></Link>
              </div>
              <nav className="flex flex-col" aria-label="Trang">
                {[{ href: "/", label: "Trang chủ" }, ...NAV, { href: "/trinh-chieu", label: "Trình chiếu ảnh cưới" }].map((n) => (
                  <Link key={n.href} href={n.href} className={`drawer-link ${isOn(path, n.href) ? "on" : ""}`}>{n.label}<ArrowRight size={16} className="muted" /></Link>
                ))}
              </nav>
              <div className="flex flex-col gap-2">
                {user ? (
                  <>
                    <Link href="/bang-dieu-khien" className="btn btn-primary">Thiệp của tôi</Link>
                    {admin && <Link href="/admin-ad" className="btn">Quản trị</Link>}
                    <button className="btn btn-ghost" onClick={out}>Đăng xuất</button>
                  </>
                ) : (
                  <>
                    <Link href="/dang-nhap?tab=dang-ky" className="btn btn-primary"><UserPlus size={16} /> Đăng ký miễn phí</Link>
                    <Link href="/dang-nhap" className="btn"><LogIn size={16} /> Đăng nhập</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
