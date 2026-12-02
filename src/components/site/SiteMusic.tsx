"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSettings } from "@/lib/useSettings";
import { OTHER_MUSIC_EVENT } from "@/lib/music";

const PREF = "loimoi-site-music"; // "on" | "off": lựa chọn của khách, nhớ trên trình duyệt
const readPref = () => { try { return localStorage.getItem(PREF); } catch { return null; } };
const writePref = (v: "on" | "off") => { try { localStorage.setItem(PREF, v); } catch {} };

/**
 * Nhạc nền website (quản trị chọn bài và âm lượng trong /admin-ad/nhac).
 * - Nút tròn nổi góc dưới bên phải để khách bật/tắt; lựa chọn được nhớ.
 * - Nằm trong layout chung nên nhạc phát liên tục khi chuyển trang.
 * - Trình duyệt không cho tự phát khi chưa chạm: nếu quản trị bật "tự phát", nhạc bắt đầu ở lần chạm đầu tiên (trừ khi khách đã tắt).
 * - Tự tạm dừng khi nhạc thiệp / trình soạn / trình chiếu phát, và không chạy ở trang có nhạc riêng (trình chiếu).
 */
export function SiteMusic() {
  const { site } = useSettings();
  const bgm = site.bgm;
  const path = usePathname();
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const enabled = bgm.on && !!bgm.url && !path.startsWith("/trinh-chieu");

  // Tạo / cập nhật thẻ audio khi đổi bài hoặc âm lượng
  useEffect(() => {
    if (!enabled) { audio.current?.pause(); setPlaying(false); return; }
    let a = audio.current;
    if (!a || a.dataset.src !== bgm.url) {
      a?.pause();
      a = new Audio();
      a.preload = "none";
      a.loop = true;
      a.src = bgm.url;
      a.dataset.src = bgm.url;
      a.onplay = () => setPlaying(true);
      a.onpause = () => setPlaying(false);
      audio.current = a;
    }
    a.volume = Math.max(0, Math.min(1, (bgm.volume ?? 40) / 100));
  }, [enabled, bgm.url, bgm.volume]);

  // Tự phát ở lần chạm đầu (nếu quản trị bật và khách chưa tắt)
  useEffect(() => {
    if (!enabled || !bgm.autoStart || readPref() === "off") return;
    const start = () => { if (readPref() !== "off") audio.current?.play().catch(() => {}); cleanup(); };
    const cleanup = () => { window.removeEventListener("pointerdown", start); window.removeEventListener("keydown", start); };
    if (readPref() === "on") { audio.current?.play().catch(() => {}); }
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return cleanup;
  }, [enabled, bgm.autoStart]);

  // Khách đã bật ở trang trước thì tiếp tục (sau lần chạm đầu trình duyệt cho phép)
  useEffect(() => {
    if (!enabled || bgm.autoStart || readPref() !== "on") return;
    audio.current?.play().catch(() => {
      const go = () => { audio.current?.play().catch(() => {}); };
      window.addEventListener("pointerdown", go, { once: true });
    });
  }, [enabled, bgm.autoStart]);

  // Nhạc khác bắt đầu → tạm dừng
  useEffect(() => {
    const stop = () => audio.current?.pause();
    window.addEventListener(OTHER_MUSIC_EVENT, stop);
    return () => window.removeEventListener(OTHER_MUSIC_EVENT, stop);
  }, []);
  useEffect(() => () => audio.current?.pause(), []);

  if (!enabled) return null;
  const toggle = () => {
    const a = audio.current; if (!a) return;
    if (playing) { a.pause(); writePref("off"); }
    else { a.play().then(() => writePref("on")).catch(() => {}); }
  };
  return (
    <button type="button" className={`site-music${playing ? " on" : ""}`} onClick={toggle}
      aria-label={playing ? "Tắt nhạc nền" : "Bật nhạc nền"} aria-pressed={playing} title={playing ? `Đang phát: ${bgm.name || "nhạc nền"} · bấm để tắt` : "Bật nhạc nền"}>
      <span className="site-music-icon" aria-hidden="true">
        {playing ? (
          <span className="site-music-bars"><i /><i /><i /><i /></span>
        ) : (
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M9 18a3 3 0 1 1-2-2.83V5l12-2v11a3 3 0 1 1-2-2.83V6.2L9 7.7z" /></svg>
        )}
      </span>
      {!playing && <span className="site-music-x" aria-hidden="true" />}
    </button>
  );
}
