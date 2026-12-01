import Link from "next/link";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";
import { CATEGORIES } from "@/lib/catalog";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t" style={{ borderColor: "var(--line)", background: "var(--card)" }}>
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="muted max-w-xs text-sm">Tạo thiệp mời online đẹp trong vài phút. Gửi link qua Zalo, Messenger và theo dõi khách xác nhận ngay trên điện thoại.</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">Mẫu thiệp</h3>
          <ul className="muted flex flex-col gap-2 text-sm">
            {CATEGORIES.map((c) => <li key={c.id}><Link href={`/mau-thiep?loai=${c.id}`} className="hover:underline">{c.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">ThiepOnline</h3>
          <ul className="muted flex flex-col gap-2 text-sm">
            <li><Link href="/tinh-nang" className="hover:underline">Tính năng</Link></li>
            <li><Link href="/bang-gia" className="hover:underline">Bảng giá</Link></li>
            <li><Link href="/lien-he" className="hover:underline">Liên hệ</Link></li>
            <li><Link href="/chinh-sach" className="hover:underline">Chính sách & điều khoản</Link></li>
            <li><Link href="/quan-tri" className="hover:underline">Quản trị</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">Hỗ trợ</h3>
          <ul className="muted flex flex-col gap-2 text-sm">
            <li>{SITE.contact.email}</li>
            <li>{SITE.contact.phone}</li>
            <li>{SITE.contact.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t py-5 text-center text-xs muted" style={{ borderColor: "var(--line)" }}>© {new Date().getFullYear()} {SITE.name}. Mọi quyền được bảo lưu.</div>
    </footer>
  );
}
