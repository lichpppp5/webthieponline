"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { defaultContent, samplePhotosFor } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";
import { InvitationView } from "@/components/invitation/InvitationView";
import { Device } from "@/components/site/Device";
import { FEATURES } from "./Features";
import { Reveal } from "@/components/site/Reveal";

const DEMO = "hong-nhung";

/** "Khách mời nhận được gì": điện thoại tự cuộn qua một thiệp mẫu + danh sách tính năng chính. */
export function GuestShowcase() {
  const settings = useSettings();
  const box = useRef<HTMLDivElement>(null);
  // Tự cuộn chậm; dừng khi người dùng rê chuột / chạm vào, hoặc khi máy bật giảm chuyển động.
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let paused = false, dir = 1, raf = 0, last = 0;
    const step = (ts: number) => {
      if (!paused && ts - last > 30) {
        last = ts;
        el.scrollTop += dir * 1.2;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) dir = -1;
        if (el.scrollTop <= 0) dir = 1;
      }
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(step); });
    io.observe(el);
    const stop = () => (paused = true), go = () => (paused = false);
    el.addEventListener("mouseenter", stop); el.addEventListener("mouseleave", go);
    el.addEventListener("touchstart", stop, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("mouseenter", stop); el.removeEventListener("mouseleave", go); el.removeEventListener("touchstart", stop); };
  }, []);
  const content = { ...defaultContent(DEMO), photos: samplePhotosFor(DEMO, settings) };
  return (
    <section className="container-x mt-24" aria-labelledby="guest-title">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,380px)_1fr]">
        <Reveal variant="left" className="mx-auto w-[300px] max-w-full sm:w-[340px]">
          <Device lite scrollRef={box} style={{ height: 640 }}>
            <InvitationView content={content} templateId={DEMO} mode="preview" showBrand={false} />
          </Device>
        </Reveal>
        <div>
          <Reveal>
            <p className="eyebrow">Khách mời nhận được gì</p>
            <h2 id="guest-title" className="font-display mt-2 text-3xl font-bold sm:text-4xl">Một đường link, đủ mọi thứ khách cần</h2>
            <p className="muted mt-3 max-w-xl">Khách mở trên điện thoại, không cần cài ứng dụng. Thiệp có tên riêng từng người, chỉ đường, lịch âm, xác nhận tham dự và mã QR mừng.</p>
          </Reveal>
          <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {FEATURES.slice(0, 6).map(({ icon: Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={(i % 2) * 90} className="flex gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" style={{ background: "var(--soft)", color: "var(--accent)" }}><Icon size={20} /></span>
                <span><b className="block">{title}</b><span className="muted text-sm leading-relaxed">{text}</span></span>
              </Reveal>
            ))}
          </ul>
          <Link href="/tinh-nang" className="btn mt-8">Xem tất cả tính năng <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}
