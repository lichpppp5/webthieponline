"use client";
import Link from "next/link";
import { useState } from "react";
import { Eye, Loader2, Save } from "lucide-react";
import { BUILTIN_PHOTOS, CATEGORIES, CATMAP, TEMPLATES, isTemplateHidden, thumbPhotoFor } from "@/lib/catalog";
import { SamplePhotos } from "@/components/admin/SamplePhotos";
import type { TemplateOverride } from "@/lib/types";
import { TemplateThumb } from "@/components/invitation/TemplateThumb";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useSettingsEditor } from "@/components/admin/useAdmin";
import { MIN_PUBLISHED, TOP_N, autoPopular, isPopular, useTemplateUsage } from "@/lib/useTemplateUsage";

export default function Page() {
  const { s, update, save, dirty, saving } = useSettingsEditor();
  const [cat, setCat] = useState("all");
  const set = (id: string, patch: TemplateOverride) => update((x) => ({ ...x, templates: { ...x.templates, [id]: { ...x.templates[id], ...patch } } }));
  const usage = useTemplateUsage();
  const auto = autoPopular(usage);
  const list = TEMPLATES.filter((t) => cat === "all" || t.cat === cat);
  return (
    <>
      <AdminTitle group="Nội dung" title="Mẫu thiệp" desc={`Tải ảnh mẫu, chọn ảnh đại diện, ẩn mẫu khỏi thư viện hoặc gắn nhãn “Mới”. Nhãn “Phổ biến” tự hiện cho tối đa ${TOP_N} mẫu có từ ${MIN_PUBLISHED} thiệp đã phát hành trở lên; bạn có thể bật/tắt thủ công. Thiệp khách đã tạo bằng mẫu bị ẩn vẫn hoạt động bình thường.`}>
        <button className="btn btn-primary" onClick={save} disabled={!dirty || saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu thay đổi</button>
      </AdminTitle>
      <div className="seg mb-6 flex-wrap">
        <button className={cat === "all" ? "on" : ""} onClick={() => setCat("all")}>Tất cả ({TEMPLATES.length})</button>
        {CATEGORIES.map((c) => <button key={c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.short}</button>)}
      </div>
      {s && <SamplePhotos s={s} update={update} />}
      {!s ? <p className="muted">Đang tải…</p> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((t) => {
            const o = s.templates[t.id] || {};
            const isNew = o.isNew ?? !!t.isNew, hidden = isTemplateHidden(t, o);
            const pool = (s.samplePhotos[t.cat] || []).length ? s.samplePhotos[t.cat]! : BUILTIN_PHOTOS[t.cat] || [];
            const popMode = o.popular === true ? "on" : o.popular === false ? "off" : "auto";
            return (
              <div key={t.id} className="card overflow-hidden" style={hidden ? { opacity: 0.55 } : undefined}>
                <div className="relative aspect-[3/4]"><TemplateThumb t={t} live={false} photo={thumbPhotoFor(t.id, s)} /></div>
                <div className="flex flex-col gap-2 p-3 text-sm">
                  <div className="flex items-center justify-between gap-2"><b className="truncate">{t.name}</b><Link href={`/xem-mau/${t.id}`} target="_blank" className="muted" aria-label={`Xem mẫu ${t.name}`}><Eye size={15} /></Link></div>
                  <span className="muted -mt-1.5 text-xs">{CATMAP[t.cat].short} · {t.style}{t.legacy ? " · mẫu cũ" : ""}</span>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={!hidden} onChange={(e) => set(t.id, { hidden: !e.target.checked })} />Hiện trong thư viện</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={isNew} onChange={(e) => set(t.id, { isNew: e.target.checked })} />Nhãn “Mới”</label>
                  <span className="muted text-xs">{usage[t.id] || 0} thiệp đã phát hành{isPopular(t.id, o, auto) ? " · đang hiện “Phổ biến”" : ""}</span>
                  <select className="input !py-1 text-xs" value={o.cover === "none" ? "none" : o.cover ? String(pool.indexOf(o.cover)) : "auto"} aria-label={`Ảnh đại diện cho ${t.name}`}
                    onChange={(e) => { const v = e.target.value; set(t.id, { cover: v === "auto" ? undefined : v === "none" ? "none" : pool[Number(v)] }); }}>
                    <option value="auto">Ảnh đại diện: tự động</option>
                    <option value="none">Ảnh đại diện: hình vẽ của mẫu</option>
                    {pool.map((_, i) => <option key={i} value={i}>Ảnh đại diện: ảnh mẫu số {i + 1}</option>)}
                  </select>
                  <select className="input !py-1 text-xs" value={popMode} aria-label={`Nhãn Phổ biến cho ${t.name}`}
                    onChange={(e) => set(t.id, { popular: e.target.value === "on" ? true : e.target.value === "off" ? false : undefined })}>
                    <option value="auto">“Phổ biến”: tự động</option>
                    <option value="on">“Phổ biến”: luôn hiện</option>
                    <option value="off">“Phổ biến”: không hiện</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
