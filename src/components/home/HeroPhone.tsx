"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { defaultContent, samplePhotosFor, TEMPLATES, type Template } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";
import { InvitationView } from "@/components/invitation/InvitationView";
import { TemplateThumb } from "@/components/invitation/TemplateThumb";

/** Các mẫu luân phiên ở đầu trang chủ: ưu tiên mẫu theo xu hướng 2026 và một mẫu truyền thống. */
const ROTATE = ["ngoc-trai", "trang-sao", "no-hong", "hong-hy", "bia-cuoi"];
const tpl = (id: string) => TEMPLATES.find((x) => x.id === id) as Template;

export function HeroPhone() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const settings = useSettings();
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const iv = setInterval(() => setI((x) => (x + 1) % ROTATE.length), 5000);
    return () => clearInterval(iv);
  }, [paused]);
  const id = ROTATE[i];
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
        <TemplateThumb key={prev.id} t={prev} live={false} />
      </button>
      <button type="button" className="hero-back hero-back-r" onClick={() => setI(nextI)} aria-label={`Xem mẫu ${next.name}`}>
        <TemplateThumb key={next.id} t={next} live={false} />
      </button>
      <div className="float relative z-[2]">
        <div className="phone-frame h-[600px]" key={id}>
          <div className="inv-reveal">
            <InvitationView content={{ ...defaultContent(id), photos: samplePhotosFor(id, settings) }} templateId={id} mode="preview" showBrand={false} />
          </div>
        </div>
      </div>
      {/* Thông báo minh hoạ, đặt ra ngoài viền điện thoại để không che nội dung thiệp */}
      <div className="hero-chip hero-chip-l" aria-hidden="true">
        <span className="hero-ava" style={{ background: "linear-gradient(135deg,#f4708f,#ffb36b)" }}>L</span>
        <span><b>Chị Lan đã mở thiệp</b><small>Link riêng · vừa xong</small></span>
      </div>
      <div className="hero-chip hero-chip-r" aria-hidden="true">
        <span className="hero-ava" style={{ background: "linear-gradient(135deg,#34c38f,#2a9d8f)" }}><Check size={15} /></span>
        <span><b>Anh Tuấn sẽ tham dự</b><small>2 người · bên nhà trai</small></span>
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
