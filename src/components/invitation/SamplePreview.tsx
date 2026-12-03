"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { CATMAP, defaultContent, getTemplate, samplePhotosFor } from "@/lib/catalog";
import type { MusicSetting } from "@/lib/types";
import { useSettings } from "@/lib/useSettings";
import { InvitationView } from "./InvitationView";
import { SampleMusicPicker, musicPickCode } from "./SampleMusicPicker";

/**
 * Thiệp mẫu đầy đủ, kèm ảnh minh hoạ mà quản trị đã tải lên cho loại thiệp này (ảnh bìa + album).
 * withBar: thanh trên cùng (Mẫu khác / Dùng mẫu này) và nút chọn nhạc; nhạc đã chọn được mang sang trình soạn.
 */
export function SamplePreview({ templateId, withBar = false }: { templateId: string; withBar?: boolean }) {
  const settings = useSettings();
  const base = useMemo(() => defaultContent(templateId), [templateId]);
  const [music, setMusic] = useState<MusicSetting>(base.music);
  const content = useMemo(() => ({ ...base, music, photos: samplePhotosFor(templateId, settings) }), [base, music, templateId, settings]);
  const view = <InvitationView content={content} templateId={templateId} mode="sample" showBrand={false} />;
  if (!withBar) return view;
  const t = getTemplate(templateId);
  const pick = musicPickCode(music);
  return (
    <>
      <div className="sticky top-0 z-20 border-b bg-white/85 backdrop-blur" style={{ borderColor: "rgba(0,0,0,.08)" }}>
        <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-4">
          <Link href="/mau-thiep" className="btn btn-sm btn-ghost"><ArrowLeft size={16} /> Mẫu khác</Link>
          <span className="truncate text-sm font-semibold">{t.name} · {CATMAP[t.cat].short}</span>
          <Link href={`/tao-thiep?mau=${t.id}${pick ? `&nhac=${encodeURIComponent(pick)}` : ""}`} className="btn btn-sm btn-primary ml-auto">Dùng mẫu này</Link>
        </div>
      </div>
      <div className="mx-auto max-w-xl shadow-2xl">{view}</div>
      <SampleMusicPicker value={music} library={settings.musicLibrary} onChange={setMusic} />
    </>
  );
}
