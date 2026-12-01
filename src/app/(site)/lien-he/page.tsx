import type { Metadata } from "next";
import { Mail, Phone, Clock, MapPin } from "lucide-react";
import { SITE } from "@/lib/site";
import { ContactForm } from "@/components/site/ContactForm";

export const metadata: Metadata = { title: "Liên hệ" };

export default function Page() {
  const rows = [
    [Mail, "Email", SITE.contact.email],
    [Phone, "Điện thoại / Zalo", SITE.contact.phone],
    [Clock, "Giờ làm việc", SITE.contact.hours],
    [MapPin, "Địa chỉ", SITE.contact.address],
  ] as const;
  return (
    <div className="container-x grid gap-12 py-12 md:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="eyebrow">Liên hệ</p>
        <h1 className="font-display mt-2 text-4xl font-bold">Chúng tôi luôn sẵn lòng giúp</h1>
        <p className="muted mt-3 max-w-md">Cần làm thiệp trọn gói, hỏi về gói Cao cấp hay gặp lỗi khi soạn thiệp? Gửi tin nhắn, chúng tôi trả lời trong ngày làm việc.</p>
        <ul className="mt-8 flex flex-col gap-4">
          {rows.map(([Icon, k, v]) => (
            <li key={k} className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: "var(--soft)", color: "var(--accent)" }}><Icon size={18} /></span>
              <div><div className="muted text-xs">{k}</div><div className="font-medium select-all">{v}</div></div>
            </li>
          ))}
        </ul>
      </div>
      <ContactForm />
    </div>
  );
}
