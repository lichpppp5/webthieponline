"use client";
import { Clock, Facebook, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useSettings } from "@/lib/useSettings";

/** Thẻ kênh liên hệ (chỉ hiện kênh quản trị đã điền trong /quan-tri/website). */
export function ContactChannels() {
  const { site } = useSettings();
  const tel = site.phone.replace(/\s/g, "");
  const zalo = site.zalo || (tel ? `https://zalo.me/${tel}` : "");
  const cards = ([
    [MessageCircle, "Zalo", site.zalo ? "Nhắn Zalo" : site.phone, zalo, "Trả lời nhanh nhất"],
    [Phone, "Điện thoại", site.phone, tel ? `tel:${tel}` : "", site.hours],
    [Mail, "Email", site.email, site.email ? `mailto:${site.email}` : "", "Gửi kèm ảnh, tài liệu"],
    [Facebook, "Facebook", site.facebook ? "Nhắn tin trang" : "", site.facebook, ""],
  ] as [typeof Phone, string, string, string, string][]).filter(([, , v, href]) => v && href);
  if (!cards.length) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {cards.map(([Icon, k, v, href, sub]) => (
        <a key={k} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="card card-hover flex items-center gap-3.5 p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: "var(--soft)", color: "var(--accent)" }}><Icon size={20} /></span>
          <span className="min-w-0"><small className="muted block">{k}</small><b className="block truncate">{v}</b>{sub && <small className="muted block truncate">{sub}</small>}</span>
        </a>
      ))}
    </div>
  );
}

/** Giờ làm việc & địa chỉ (nếu có). */
export function ContactMeta() {
  const { site } = useSettings();
  if (!site.hours && !site.address) return null;
  return (
    <ul className="muted flex flex-col gap-2 text-sm">
      {site.hours && <li className="flex items-center gap-2"><Clock size={15} /> {site.hours}</li>}
      {site.address && <li className="flex items-center gap-2"><MapPin size={15} /> {site.address}</li>}
    </ul>
  );
}
