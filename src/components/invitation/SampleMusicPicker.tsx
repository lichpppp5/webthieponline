"use client";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Music2, Pause, Play } from "lucide-react";
import { MUSIC_LIST } from "@/lib/catalog";
import { musicBox } from "@/lib/music";
import type { MusicSetting, MusicTrack } from "@/lib/types";

/** Mã lựa chọn nhạc gửi kèm đường dẫn "Dùng mẫu này": "b:<giai điệu>" hoặc "l:<mã bài trong kho>". */
export const musicPickCode = (m: MusicSetting) => (m.kind === "library" ? `l:${m.builtin}` : m.kind === "builtin" ? `b:${m.builtin}` : m.kind === "none" ? "none" : "");

/** Nút chọn nhạc nổi ở trang xem thiệp mẫu: nghe thử ngay, thiệp mẫu cũng đổi theo. */
export function SampleMusicPicker({ value, library, onChange }: { value: MusicSetting; library: MusicTrack[]; onChange: (m: MusicSetting) => void }) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => () => musicBox().stop(), []);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  const play = (m: MusicSetting) => {
    const ok = m.kind === "library" ? musicBox().playUrl(m.url) : m.kind === "builtin" ? musicBox().playBuiltin(m.builtin) : (musicBox().stop(), false);
    setPlaying(ok);
  };
  const choose = (m: MusicSetting) => { onChange(m); play(m); };
  const label = value.kind === "none" ? "Không dùng nhạc"
    : value.kind === "library" ? library.find((x) => x.id === value.builtin)?.name || "Kho nhạc"
    : MUSIC_LIST.find(([id]) => id === value.builtin)?.[1] || "Nhạc nền";
  const isOn = (k: MusicSetting["kind"], id: string) => value.kind === k && value.builtin === id;

  return (
    <div ref={box} className="smp">
      {open && (
        <div className="smp-sheet" role="listbox" aria-label="Chọn nhạc nền cho thiệp">
          <p className="smp-k">Giai điệu có sẵn</p>
          {MUSIC_LIST.map(([id, name]) => (
            <button key={id} role="option" aria-selected={isOn("builtin", id)} className="smp-opt" onClick={() => choose({ kind: "builtin", builtin: id, url: "" })}>
              <Music2 size={15} /> <span>{name}</span> {isOn("builtin", id) && <Check size={15} className="ml-auto" />}
            </button>
          ))}
          {library.length > 0 && <p className="smp-k">Kho nhạc mẫu</p>}
          {library.map((m) => (
            <button key={m.id} role="option" aria-selected={isOn("library", m.id)} className="smp-opt" onClick={() => choose({ kind: "library", builtin: m.id, url: m.url })}>
              <Music2 size={15} /> <span>{m.name}</span> {isOn("library", m.id) && <Check size={15} className="ml-auto" />}
            </button>
          ))}
          <button role="option" aria-selected={value.kind === "none"} className="smp-opt muted" onClick={() => { onChange({ kind: "none", builtin: value.builtin, url: "" }); musicBox().stop(); setPlaying(false); }}>
            <span>Không dùng nhạc</span> {value.kind === "none" && <Check size={15} className="ml-auto" />}
          </button>
        </div>
      )}
      <div className="smp-bar">
        <button className="smp-play" onClick={() => { if (playing) { musicBox().stop(); setPlaying(false); } else play(value); }} disabled={value.kind === "none"} aria-label={playing ? "Dừng nhạc" : "Nghe nhạc"}>
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button className="smp-pick" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="smp-lbl">Nhạc: <b>{label}</b></span> <ChevronDown size={15} />
        </button>
      </div>
    </div>
  );
}
