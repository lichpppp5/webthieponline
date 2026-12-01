"use client";
import { useEffect, useRef, useState } from "react";
import { defaultContent, type Template } from "@/lib/catalog";
import { Cover } from "./Cover";
import { themeStyle } from "./theme";

/** Bìa thu nhỏ của mẫu. Hiệu ứng bay chỉ chạy khi thẻ đang nằm trong màn hình. */
export function TemplateThumb({ t, live = true }: { t: Template; live?: boolean }) {
  const c = defaultContent(t.id);
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!live || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), { rootMargin: "60px" });
    io.observe(el);
    return () => io.disconnect();
  }, [live]);
  return (
    <div ref={ref} className={`inv-mini${playing ? " playing" : ""}`} style={themeStyle(t)}>
      <div className={`inv tx-${t.texture || "none"}`}>
        <Cover c={c} t={t} still={!live} />
      </div>
    </div>
  );
}
