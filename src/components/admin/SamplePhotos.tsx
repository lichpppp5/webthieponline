"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { BUILTIN_PHOTOS, CATEGORIES } from "@/lib/catalog";
import { photoSrc } from "@/lib/photo";
import type { CategoryId, SiteSettings } from "@/lib/types";
import { getApi } from "@/lib/data";
import { mapLimit, prepareImage } from "@/lib/image";
import { useAuth } from "@/components/site/AuthProvider";
import { useToast } from "@/components/site/Toast";

const MAX = 12;

/** Ảnh minh hoạ cho thiệp mẫu, theo từng loại thiệp. Ảnh đầu tiên của mỗi mẫu là ảnh bìa; các ảnh sau vào album. */
export function SamplePhotos({ s, update }: { s: SiteSettings; update: (f: (s: SiteSettings) => SiteSettings) => void }) {
  const { mode } = useAuth();
  const toast = useToast();
  const [cat, setCat] = useState<CategoryId>("cuoi");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = s.samplePhotos[cat] || [];
  const setList = (next: string[]) => update((x) => ({ ...x, samplePhotos: { ...x.samplePhotos, [cat]: next } }));

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = MAX - list.length;
    if (room <= 0) return toast(`Mỗi loại thiệp tối đa ${MAX} ảnh.`);
    setBusy(true);
    const added: string[] = [];
    try {
      // Demo lưu ảnh trong trình duyệt nên thu nhỏ hơn để không đầy bộ nhớ. Tải 3 ảnh song song.
      const res = await mapLimit(Array.from(files).slice(0, room), 3, async (f) => {
        const { blob, ext } = await prepareImage(f, { max: mode === "demo" ? 900 : 1600, quality: mode === "demo" ? 0.7 : 0.8 });
        return getApi().uploadFile(blob, "photo", ext);
      });
      added.push(...res.filter((r): r is string => typeof r === "string"));
      const err = res.find((r) => r instanceof Error) as Error | undefined;
      if (err) toast(`${res.length - added.length} ảnh chưa tải được: ${err.message}`);
      setList([...list, ...added]);
      toast(`Đã thêm ${added.length} ảnh. Bấm “Lưu thay đổi” để áp dụng.`);
    } catch (e) { toast((e as Error).message); if (added.length) setList([...list, ...added]); }
    setBusy(false);
    if (input.current) input.current.value = "";
  };
  const move = (i: number) => { const n = [...list]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setList(n); };

  return (
    <section className="card mb-8 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Ảnh mẫu theo loại thiệp</h2>
          <p className="muted mt-1 max-w-2xl text-sm">Ảnh hiện ở trang xem mẫu (ảnh bìa và album) và làm ảnh đại diện cho các mẫu trong thư viện. Mỗi mẫu tự lấy một ảnh bìa khác nhau từ danh sách. Nên dùng ảnh do bạn chụp hoặc ảnh có giấy phép dùng thương mại (ví dụ Unsplash, Pexels), ảnh dọc 3:4 đẹp nhất.</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={s.thumbPhotos} onChange={(e) => update((x) => ({ ...x, thumbPhotos: e.target.checked }))} />
          Dùng ảnh làm ảnh đại diện mẫu
        </label>
      </div>
      <div className="seg mt-4 flex-wrap">
        {CATEGORIES.map((c) => (
          <button key={c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.short} ({(s.samplePhotos[c.id] || []).length || `${(BUILTIN_PHOTOS[c.id] || []).length} có sẵn`})</button>
        ))}
      </div>
      {list.length === 0 && (BUILTIN_PHOTOS[cat] || []).length > 0 && (
        <div className="mt-4 rounded-xl p-3 text-sm" style={{ background: "var(--soft)" }}>
          <p>Đang dùng <b>{BUILTIN_PHOTOS[cat]!.length} ảnh có sẵn</b> (Pexels, được dùng thương mại miễn phí). Tải ảnh riêng lên thì ảnh của bạn sẽ thay thế bộ này.</p>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {BUILTIN_PHOTOS[cat]!.map((src, i) => <img key={src} src={photoSrc(src)} alt={`Ảnh có sẵn ${i + 1}`} className="h-24 w-16 shrink-0 rounded-lg object-cover" loading="lazy" />)}
          </div>
          <button className="btn btn-sm mt-2" onClick={() => setList([...(BUILTIN_PHOTOS[cat] || [])])}>Chép bộ ảnh có sẵn để sắp xếp / xoá bớt</button>
        </div>
      )}
      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {list.map((src, i) => (
          <figure key={src + i} className="group relative aspect-[3/4] overflow-hidden rounded-xl" style={{ background: "var(--soft)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoSrc(src)} alt={`Ảnh mẫu ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
            <span className="absolute left-1.5 top-1.5 rounded-md bg-black/55 px-1.5 text-xs text-white">{i + 1}</span>
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1">
              {i > 0 ? <button className="btn btn-sm !px-1.5" onClick={() => move(i)} aria-label="Đưa lên trước"><ArrowLeft size={14} /></button> : <span />}
              <button className="btn btn-sm !px-1.5" onClick={() => setList(list.filter((_, j) => j !== i))} aria-label="Xoá ảnh"><Trash2 size={14} /></button>
            </div>
          </figure>
        ))}
        {list.length < MAX && (
          <button className="grid aspect-[3/4] place-items-center rounded-xl border-2 border-dashed text-sm muted" style={{ borderColor: "var(--line)" }} onClick={() => input.current?.click()} disabled={busy}>
            <span className="flex flex-col items-center gap-1.5">{busy ? <Loader2 className="animate-spin" /> : <ImagePlus />}{busy ? "Đang tải…" : "Thêm ảnh"}</span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
      {mode === "demo" && <p className="hint mt-3">Chế độ demo lưu ảnh trong trình duyệt (dung lượng có hạn). Nối Supabase để lưu ảnh trên máy chủ.</p>}
    </section>
  );
}
