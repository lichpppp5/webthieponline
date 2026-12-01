"use client";
import { useEffect, useRef, useState, type ElementType, type ReactNode, type CSSProperties } from "react";

/**
 * Hiện dần phần tử khi cuộn tới. Nội dung luôn hiển thị khi chưa có JS:
 * chỉ những phần tử nằm ngoài màn hình lúc trang tải mới bị ẩn rồi hiện dần.
 */
export function Reveal({
  children, as, delay = 0, className = "", style, variant = "up", id,
}: { children: ReactNode; as?: ElementType; delay?: number; className?: string; style?: CSSProperties; variant?: "up" | "zoom" | "left" | "right"; id?: string }) {
  const Tag = (as || "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "wait" | "in">("idle");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92 && r.bottom > 0) return; // đã thấy sẵn → giữ nguyên
    setState("wait");
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setState("in"); io.disconnect(); }
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    const safety = setTimeout(() => setState("in"), 30000);
    return () => { io.disconnect(); clearTimeout(safety); };
  }, []);
  return (
    <Tag ref={ref} id={id} className={`reveal reveal-${variant} ${state === "wait" ? "is-wait" : ""} ${state === "in" ? "is-in" : ""} ${className}`} style={{ ...style, ["--rd" as string]: `${delay}ms` }}>
      {children}
    </Tag>
  );
}
