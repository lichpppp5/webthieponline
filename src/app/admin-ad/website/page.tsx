"use client";
import { Loader2, Save } from "lucide-react";
import type { SiteInfo } from "@/lib/types";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useSettingsEditor } from "@/components/admin/useAdmin";

const FIELDS: [keyof Omit<SiteInfo, "announcement" | "bgm">, string, string][] = [
  ["email", "Email liên hệ", "lienhe@ten-mien.vn"], ["phone", "Điện thoại / Zalo", "0900 000 000"], ["hours", "Giờ làm việc", "Thứ Hai – Thứ Bảy, 8:00 – 18:00"],
  ["address", "Địa chỉ", "TP. Hồ Chí Minh"], ["facebook", "Link Facebook", "https://facebook.com/..."], ["zalo", "Link Zalo", "https://zalo.me/..."], ["tiktok", "Link TikTok", "https://tiktok.com/@..."],
];

export default function Page() {
  const { s, update, save, dirty, saving } = useSettingsEditor();
  const set = (patch: Partial<SiteInfo>) => update((x) => ({ ...x, site: { ...x.site, ...patch } }));
  return (
    <>
      <AdminTitle group="Nội dung" title="Website" desc="Thông tin liên hệ hiện ở chân trang và trang Liên hệ, cùng thanh thông báo trên đầu website (ví dụ chương trình khuyến mãi).">
        <button className="btn btn-primary" onClick={save} disabled={!dirty || saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu thay đổi</button>
      </AdminTitle>
      {!s ? <p className="muted">Đang tải…</p> : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card flex flex-col gap-4 p-5">
            <h2 className="font-semibold">Thông tin liên hệ</h2>
            {FIELDS.map(([k, l, ph]) => (
              <label key={k} className="label">{l}<input className="input" value={s.site[k]} placeholder={ph} onChange={(e) => set({ [k]: e.target.value })} /></label>
            ))}
          </section>
          <section className="card flex h-fit flex-col gap-4 p-5">
            <h2 className="font-semibold">Thanh thông báo</h2>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.site.announcement.on} onChange={(e) => set({ announcement: { ...s.site.announcement, on: e.target.checked } })} />Hiện thanh thông báo</label>
            <label className="label">Nội dung<input className="input" value={s.site.announcement.text} placeholder="VD: Giảm 30% gói Cao cấp đến hết 31/12 với mã CUOI2027" onChange={(e) => set({ announcement: { ...s.site.announcement, text: e.target.value } })} /></label>
            <label className="label">Liên kết khi bấm (không bắt buộc)<input className="input" value={s.site.announcement.link} placeholder="/bang-gia" onChange={(e) => set({ announcement: { ...s.site.announcement, link: e.target.value } })} /></label>
            {s.site.announcement.text && (
              <div>
                <p className="hint mb-1.5">Xem trước</p>
                <div className="rounded-lg px-4 py-2 text-center text-[13px] font-medium" style={{ background: "linear-gradient(90deg, var(--accent), var(--accent-2))", color: "var(--accent-ink)" }}>{s.site.announcement.text}</div>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
