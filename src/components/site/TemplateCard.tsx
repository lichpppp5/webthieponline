import Link from "next/link";
import { Eye, PenLine } from "lucide-react";
import { CATMAP, SKINS, type Template } from "@/lib/catalog";
import { Reveal } from "./Reveal";
import { TemplateThumb } from "@/components/invitation/TemplateThumb";
import { ScreenChrome } from "./Device";

/** Thẻ mẫu thiệp: bìa thiệp đặt trong khung điện thoại, rê chuột để hiện nút xem / dùng mẫu. */
export function TemplateCard({ t, i = 0 }: { t: Template; i?: number }) {
  return (
    <Reveal className="group flex flex-col items-center gap-3" delay={(i % 5) * 70}>
      <div className="phone relative w-full max-w-[240px]">
        <div className="phone-screen shine">
          <TemplateThumb t={t} />
          <ScreenChrome />
          <div className="phone-actions">
            <Link href={`/xem-mau/${t.id}`} className="btn btn-sm w-[78%]"><Eye size={14} /> Xem mẫu</Link>
            <Link href={`/tao-thiep?mau=${t.id}`} className="btn btn-sm btn-primary w-[78%]"><PenLine size={14} /> Dùng mẫu này</Link>
          </div>
        </div>
        {t.isNew && <span className="tpl-badge left-4 top-12 bg-white/95 text-rose-700">Mới</span>}
        {t.popular && <span className="tpl-badge right-4 top-12 bg-amber-400 text-amber-950">Phổ biến</span>}
        <Link href={`/xem-mau/${t.id}`} className="absolute inset-0 z-[1] rounded-[2.2rem] md:hidden" aria-label={`Xem mẫu ${t.name}`} />
      </div>
      <div className="text-center">
        <h3 className="font-display text-[17px] font-semibold leading-tight">{t.name}</h3>
        <p className="muted mt-0.5 text-[12.5px]">{CATMAP[t.cat].short} · {t.style}</p>
        <span className="tpl-skin">{SKINS.find(([k]) => k === (t.skin || "soft"))?.[1]}</span>
      </div>
    </Reveal>
  );
}
