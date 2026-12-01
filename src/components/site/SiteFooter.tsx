import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";
import { CATEGORIES } from "@/lib/catalog";
import { FooterContact } from "./SiteInfo";

const COLS: { title: string; links: [string, string][] }[] = [
  { title: "Mẫu thiệp", links: CATEGORIES.map((c) => [`/mau-thiep?loai=${c.id}`, c.label] as [string, string]) },
  { title: "Sản phẩm", links: [["/tinh-nang", "Tính năng"], ["/bang-gia", "Bảng giá"], ["/trinh-chieu", "Trình chiếu ảnh cưới"], ["/mau-thiep", "Thư viện mẫu"]] },
  { title: "Hỗ trợ", links: [["/huong-dan", "Hướng dẫn tạo thiệp"], ["/lien-he", "Liên hệ"], ["/chinh-sach", "Chính sách & điều khoản"], ["/bang-dieu-khien", "Thiệp của tôi"]] },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t" style={{ borderColor: "var(--line)", background: "var(--card)" }}>
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="muted max-w-xs text-sm leading-relaxed">Tạo thiệp mời online đẹp trong vài phút. Gửi link qua Zalo, Messenger và theo dõi khách xác nhận ngay trên điện thoại.</p>
          <FooterContact />
          <Link href="/mau-thiep" className="btn btn-primary mt-1 w-fit">Tạo thiệp miễn phí <ArrowRight size={15} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:contents">
          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="mb-3 text-sm font-semibold">{c.title}</h3>
              <ul className="muted flex flex-col gap-2 text-sm">
                {c.links.map(([href, label]) => <li key={href}><Link href={href} className="hover:underline">{label}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t" style={{ borderColor: "var(--line)" }}>
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs muted sm:flex-row">
          <span>© {new Date().getFullYear()} {SITE.name}. Mọi quyền được bảo lưu.</span>
          <span className="flex gap-4"><Link href="/chinh-sach" className="hover:underline">Điều khoản</Link><Link href="/lien-he" className="hover:underline">Liên hệ</Link></span>
        </div>
      </div>
    </footer>
  );
}
