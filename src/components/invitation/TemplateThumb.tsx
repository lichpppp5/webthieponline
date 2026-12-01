"use client";
import { useEffect, useRef, useState } from "react";
import { defaultContent, thumbPhotoFor, type Template } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";
import { Cover } from "./Cover";
import { themeStyle } from "./theme";

/**
 * Bìa thu nhỏ của mẫu. Để thư viện nhiều mẫu cuộn mượt, hiệu ứng (hoa bay, đốm sáng, ánh nhũ) chỉ chạy khi:
 * - máy có chuột: đang rê chuột lên thẻ;
 * - màn hình cảm ứng: thẻ đang nằm gần giữa màn hình (mỗi lúc chỉ 1–2 thẻ).
 * `photo` ghi đè ảnh đại diện (undefined = theo cấu hình ảnh mẫu của quản trị).
 */
export function TemplateThumb({ t, live = true, photo }: { t: Template; live?: boolean; photo?: string }) {
  const c = defaultContent(t.id);
  const settings = useSettings();
  const ph = photo ?? thumbPhotoFor(t.id, settings);
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!live || !el) return;
    if (window.matchMedia("(hover: hover)").matches) {
      // Nghe trên khung bao ngoài (lớp nút "Xem mẫu / Dùng mẫu" phủ lên bìa nên không nghe trực tiếp trên bìa).
      const host = el.closest<HTMLElement>(".group, .phone, a, button") || el;
      const on = () => setPlaying(true), off = () => setPlaying(false);
      host.addEventListener("mouseenter", on);
      host.addEventListener("mouseleave", off);
      host.addEventListener("focusin", on);
      host.addEventListener("focusout", off);
      return () => { host.removeEventListener("mouseenter", on); host.removeEventListener("mouseleave", off); host.removeEventListener("focusin", on); host.removeEventListener("focusout", off); };
    }
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" });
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
