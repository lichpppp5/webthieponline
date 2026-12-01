"use client";
import { useEffect, useRef, useState } from "react";
import { Minus, Move, Plus, RotateCcw, X } from "lucide-react";
import { DEFAULT_POS, parsePhoto, photoBg, withPos, type PhotoPos } from "@/lib/photo";

const FRAMES: [string, number][] = [["Bìa dọc", 9 / 16], ["Khung 3:4", 3 / 4], ["Vuông", 1]];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Căn vị trí & phóng to/thu nhỏ một ảnh. Kéo để dời, cuộn chuột / chụm hai ngón / thanh trượt để phóng.
 * Kết quả lưu vào đường dẫn ảnh (#x=..&y=..&z=..) nên mọi khung trong thiệp đều dùng cùng điểm tâm.
 */
export function PhotoAdjust({ url, isCover, onSave, onClose }: { url: string; isCover?: boolean; onSave: (url: string) => void; onClose: () => void }) {
  const start = parsePhoto(url);
  const [pos, setPos] = useState<PhotoPos>({ x: start.x, y: start.y, z: start.z });
  const [frame, setFrame] = useState(isCover ? 0 : 1);
  const box = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; z: number } | null>(null);

  // Cuộn chuột để phóng (listener không passive để chặn cuộn trang).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); setPos((p) => ({ ...p, z: clamp(p.z - e.deltaY * 0.0015, 1, 3) })); };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const down = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: pos.z };
    }
  };
  const move = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !box.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const z0 = pinch.current.z, d0 = pinch.current.d;
      setPos((p) => ({ ...p, z: clamp((z0 * d) / d0, 1, 3) }));
      return;
    }
    const { width, height } = box.current.getBoundingClientRect();
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    // Kéo ảnh sang phải = điểm tâm dịch sang trái. Ảnh càng phóng to thì mỗi pixel dời ít hơn.
    setPos((p) => ({ ...p, x: clamp(p.x - (dx / width) * 140 / p.z, 0, 100), y: clamp(p.y - (dy / height) * 140 / p.z, 0, 100) }));
  };
  const up = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId); if (pointers.current.size < 2) pinch.current = null; };
  const key = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 3;
    const map: Record<string, Partial<PhotoPos>> = { ArrowLeft: { x: pos.x + step }, ArrowRight: { x: pos.x - step }, ArrowUp: { y: pos.y + step }, ArrowDown: { y: pos.y - step }, "+": { z: pos.z + 0.1 }, "=": { z: pos.z + 0.1 }, "-": { z: pos.z - 0.1 } };
    const m = map[e.key];
    if (!m) return;
    e.preventDefault();
    setPos((p) => ({ x: clamp(m.x ?? p.x, 0, 100), y: clamp(m.y ?? p.y, 0, 100), z: clamp(m.z ?? p.z, 1, 3) }));
  };

  const preview = withPos(url, pos);
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Căn chỉnh ảnh" onClick={onClose}>
      <div className="card flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Căn chỉnh ảnh{isCover ? " bìa" : ""}</h2>
          <button className="btn btn-sm btn-ghost" onClick={onClose} aria-label="Đóng"><X size={16} /></button>
        </div>
        <div className="seg self-center" role="tablist" aria-label="Khung xem trước">
          {FRAMES.map(([l], i) => <button key={l} className={frame === i ? "on" : ""} onClick={() => setFrame(i)} role="tab" aria-selected={frame === i}>{l}</button>)}
        </div>
        <div
          ref={box}
          className="relative mx-auto w-full touch-none select-none overflow-hidden rounded-xl outline-none ring-offset-2 focus-visible:ring-2"
          style={{ maxWidth: frame === 0 ? 240 : 320, aspectRatio: String(FRAMES[frame][1]), cursor: "grab", background: "#111" }}
          tabIndex={0} onKeyDown={key}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          aria-label="Kéo để dời ảnh, cuộn chuột để phóng to thu nhỏ. Có thể dùng phím mũi tên và phím + -"
        >
          <div className="absolute inset-0" style={photoBg(preview)} />
          {/* Lưới chia ba để căn bố cục */}
          <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)", backgroundSize: "33.333% 33.333%", backgroundPosition: "-1px -1px" }} />
          <span className="pointer-events-none absolute left-2 top-2 flex items-center gap-1 rounded-md bg-black/55 px-2 py-1 text-xs text-white"><Move size={12} /> Kéo để dời</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-sm !px-2" onClick={() => setPos((p) => ({ ...p, z: clamp(p.z - 0.1, 1, 3) }))} aria-label="Thu nhỏ"><Minus size={14} /></button>
          <input type="range" min={1} max={3} step={0.01} value={pos.z} onChange={(e) => setPos((p) => ({ ...p, z: Number(e.target.value) }))} className="flex-1" aria-label="Mức phóng" style={{ accentColor: "var(--accent)" }} />
          <button className="btn btn-sm !px-2" onClick={() => setPos((p) => ({ ...p, z: clamp(p.z + 0.1, 1, 3) }))} aria-label="Phóng to"><Plus size={14} /></button>
          <span className="muted w-12 text-right text-xs tabular-nums">{Math.round(pos.z * 100)}%</span>
        </div>
        <p className="hint -mt-2">Mẹo: đặt khuôn mặt vào vùng giữa hoặc một phần ba phía trên. Điểm tâm này được dùng cho mọi khung ảnh trong thiệp.</p>
        <div className="flex flex-wrap justify-between gap-2">
          <button className="btn btn-sm btn-ghost" onClick={() => setPos(DEFAULT_POS)}><RotateCcw size={14} /> Đặt lại</button>
          <div className="flex gap-2">
            <button className="btn btn-sm" onClick={onClose}>Huỷ</button>
            <button className="btn btn-sm btn-primary" onClick={() => { onSave(preview); onClose(); }}>Lưu</button>
          </div>
        </div>
      </div>
    </div>
  );
}
