"use client";
import Link from "next/link";
import { useState } from "react";
import { Clock, Mail, MapPin, Phone, X } from "lucide-react";
import { useSettings } from "@/lib/useSettings";

/** Thông tin liên hệ ở chân trang (quản trị sửa trong /admin-ad/website). */
export function FooterContact() {
  const { site } = useSettings();
  const social: [string, string][] = ([["Facebook", site.facebook], ["Zalo", site.zalo], ["TikTok", site.tiktok]] as [string, string][]).filter(([, u]) => u);
  if (!site.email && !site.phone && !site.hours && social.length === 0) return null;
  return (
    <ul className="muted flex flex-col gap-2 text-sm">
      {site.phone && <li className="flex items-center gap-2"><Phone size={14} /> <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:underline">{site.phone}</a></li>}
      {site.email && <li className="flex items-center gap-2"><Mail size={14} /> <a href={`mailto:${site.email}`} className="hover:underline">{site.email}</a></li>}
      {site.hours && <li className="flex items-center gap-2"><Clock size={14} /> {site.hours}</li>}
      {social.length > 0 && (
        <li className="mt-1 flex gap-2">{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="pill" style={{ background: "var(--soft)", color: "var(--fg)" }}>{n}</a>)}</li>
      )}
    </ul>
  );
}

/** Danh sách liên hệ trên trang Liên hệ. */
export function ContactList() {
  const { site } = useSettings();
  const rows = [[Mail, "Email", site.email], [Phone, "Điện thoại / Zalo", site.phone], [Clock, "Giờ làm việc", site.hours], [MapPin, "Địa chỉ", site.address]] as const;
  if (rows.every(([, , v]) => !v)) return <p className="muted mt-8 text-sm">Gửi tin nhắn qua biểu mẫu, chúng tôi sẽ trả lời qua email hoặc điện thoại bạn để lại.</p>;
  return (
    <ul className="mt-8 flex flex-col gap-4">
      {rows.filter(([, , v]) => v).map(([Icon, k, v]) => (
        <li key={k} className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: "var(--soft)", color: "var(--accent)" }}><Icon size={18} /></span>
          <div><div className="muted text-xs">{k}</div><div className="font-medium select-all">{v}</div></div>
        </li>
      ))}
    </ul>
  );
}

/** Thanh thông báo trên đầu website, khách có thể ẩn. */
export function AnnouncementBar() {
  const { site } = useSettings();
  const a = site.announcement;
  const key = `loimoi-ann-${a.text}`;
  const [hidden, setHidden] = useState(() => { try { return typeof window !== "undefined" && sessionStorage.getItem(key) === "1"; } catch { return false; } });
  if (!a.on || !a.text || hidden) return null;
  const close = () => { setHidden(true); try { sessionStorage.setItem(key, "1"); } catch {} };
  const inner = <span>{a.text}</span>;
  return (
    <div className="relative px-10 py-2 text-center text-[13px] font-medium" style={{ background: "linear-gradient(90deg, var(--accent), var(--accent-2))", color: "var(--accent-ink)" }}>
      {a.link ? <Link href={a.link} className="underline-offset-2 hover:underline">{inner}</Link> : inner}
      <button className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full hover:bg-white/15" onClick={close} aria-label="Ẩn thông báo"><X size={14} /></button>
    </div>
  );
}
