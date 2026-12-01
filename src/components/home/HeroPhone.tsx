"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { defaultContent, isTemplateHidden, samplePhotosFor, TEMPLATES, type Template } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";
import { InvitationView } from "@/components/invitation/InvitationView";
import { TemplateThumb } from "@/components/invitation/TemplateThumb";
import { Device } from "@/components/site/Device";

/** Số mẫu luân phiên ở đầu trang chủ: lấy các mẫu mới nhất (mẫu mới luôn được thêm ở đầu danh sách). */
const HERO_COUNT = 6;
const tpl = (id: string) => TEMPLATES.find((x) => x.id === id) as Template;

export function HeroPhone() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const settings = useSettings();
  // Mẫu mới nhất đang hiện trong thư viện (bỏ qua mẫu quản trị viên đã ẩn).
  const ROTATE = TEMPLATES.filter((x) => !isTemplateHidden(x, settings.templates[x.id])).slice(0, HERO_COUNT).map((x) => x.id);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const iv = setInterval(() => setI((x) => (x + 1) % ROTATE.length), 5000);
    return () => clearInterval(iv);
  }, [paused]);
  const id = ROTATE[i % ROTATE.length];
  const t = tpl(id);
  const prevI = (i + ROTATE.length - 1) % ROTATE.length;
  const nextI = (i + 1) % ROTATE.length;
  const prev = tpl(ROTATE[prevI]);
  const next = tpl(ROTATE[nextI]);
  return (
    <div className="hero-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero-glow" aria-hidden="true" style={{ background: `radial-gradient(circle, ${t.accent}66, transparent 68%)` }} />
      {/* Hai mẫu khác nghiêng phía sau cho thấy có nhiều kiểu thiệp; bấm để chuyển */}
      <button type="button" className="hero-back hero-back-l" onClick={() => setI(prevI)} aria-label={`Xem mẫu ${prev.name}`}>
        <Device small><TemplateThumb key={prev.id} t={prev} live={false} /></Device>
      </button>
      <button type="button" className="hero-back hero-back-r" onClick={() => setI(nextI)} aria-label={`Xem mẫu ${next.name}`}>
        <Device small><TemplateThumb key={next.id} t={next} live={false} /></Device>
      </button>
      <div className="float relative z-[2]">
        <Device lite>
          <div className="inv-reveal" key={id}>
            <InvitationView content={{ ...defaultContent(id), photos: samplePhotosFor(id, settings) }} templateId={id} mode="preview" showBrand={false} />
          </div>
        </Device>
      </div>
      <div className="hero-cap">
        <span className="hero-dots">
          {ROTATE.map((r, k) => (
            <button key={r} type="button" className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Xem mẫu ${tpl(r).name}`} />
          ))}
        </span>
        <span className="hero-name"><b>{t.name}</b><span className="muted"> · {t.style}</span></span>
        <Link href={`/xem-mau/${id}`} className="hero-link">Xem mẫu <ArrowRight size={14} /></Link>
      </div>
    </div>
  );
}
