"use client";
import { useEffect, useRef, useState } from "react";
import { defaultContent, thumbPhotoFor, type Template } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";
import { Cover } from "./Cover";
import { themeStyle } from "./theme";

/** Bìa thu nhỏ của mẫu. Hiệu ứng bay chỉ chạy khi thẻ đang nằm trong màn hình. */
/** `photo` ghi đè ảnh đại diện (undefined = theo cấu hình ảnh mẫu của quản trị). */
export function TemplateThumb({ t, live = true, photo }: { t: Template; live?: boolean; photo?: string }) {
  const c = defaultContent(t.id);
  const settings = useSettings();
  const ph = photo ?? thumbPhotoFor(t.id, settings);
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
        <Cover c={c} t={t} still={!live} photo={ph || undefined} />
      </div>
    </div>
  );
}
