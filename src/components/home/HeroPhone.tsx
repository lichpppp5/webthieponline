"use client";
import { useEffect, useState } from "react";
import { defaultContent, TEMPLATES } from "@/lib/catalog";
import { InvitationView } from "@/components/invitation/InvitationView";

const ROTATE = ["hong-diep", "dem-sao", "hoa-dao", "vuon-xanh"];

export function HeroPhone() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const iv = setInterval(() => setI((x) => (x + 1) % ROTATE.length), 4500);
    return () => clearInterval(iv);
  }, []);
  const id = ROTATE[i];
  const t = TEMPLATES.find((x) => x.id === id)!;
  return (
    <div className="relative mx-auto w-[300px] max-w-full sm:w-[320px]">
      <div className="absolute -inset-10 -z-10 rounded-full opacity-60 blur-3xl" style={{ background: `radial-gradient(circle, ${t.accent}55, transparent 70%)` }} />
      <div className="float"><div className="phone-frame h-[600px]" key={id}>
        <div className="inv-reveal">
          <InvitationView content={defaultContent(id)} templateId={id} mode="preview" showBrand={false} />
        </div>
      </div></div>
      <div className="badge-float absolute -left-6 top-24 hidden rounded-2xl px-3 py-2 text-xs font-semibold shadow-soft sm:block" style={{ background: "var(--card)", color: "var(--fg)" }}>💌 Link riêng cho từng khách</div>
      <div className="badge-float absolute -right-4 bottom-32 hidden rounded-2xl px-3 py-2 text-xs font-semibold shadow-soft sm:block" style={{ background: "var(--card)", color: "var(--fg)", animationDelay: "-2.5s" }}>✅ Khách xác nhận tham dự</div>
      <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
        {ROTATE.map((r, k) => (
          <span key={r} className="h-1.5 rounded-full transition-all" style={{ width: k === i ? 22 : 6, background: k === i ? "var(--accent)" : "var(--line)" }} />
        ))}
      </div>
    </div>
  );
}
