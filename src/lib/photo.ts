// Vị trí & mức phóng của ảnh, lưu ngay trong đường dẫn ảnh dạng "anh.jpg#x=50&y=30&z=1.2".
// x, y: điểm tâm (0–100 %, mặc định 50/50); z: mức phóng (1–3, mặc định 1).
// Phần sau dấu # không gửi lên máy chủ nên ảnh vẫn tải bình thường; thiệp cũ không có # vẫn hiển thị như trước.
import type { CSSProperties } from "react";

export interface PhotoPos { x: number; y: number; z: number }
export const DEFAULT_POS: PhotoPos = { x: 50, y: 50, z: 1 };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function parsePhoto(url: string): { src: string } & PhotoPos {
  const i = url.lastIndexOf("#");
  if (i < 0) return { src: url, ...DEFAULT_POS };
  const q = new URLSearchParams(url.slice(i + 1));
  const num = (k: string, d: number) => (q.has(k) && !isNaN(Number(q.get(k))) ? Number(q.get(k)) : d);
  return { src: url.slice(0, i), x: clamp(num("x", 50), 0, 100), y: clamp(num("y", 50), 0, 100), z: clamp(num("z", 1), 1, 3) };
}

export function withPos(url: string, p: PhotoPos): string {
  const { src } = parsePhoto(url);
  const x = Math.round(clamp(p.x, 0, 100)), y = Math.round(clamp(p.y, 0, 100)), z = Math.round(clamp(p.z, 1, 3) * 100) / 100;
  return x === 50 && y === 50 && z === 1 ? src : `${src}#x=${x}&y=${y}&z=${z}`;
}

/** Style cho lớp ảnh nền (div phủ kín khung, khung cha cần overflow: hidden). */
export function photoBg(url: string): CSSProperties {
  const p = parsePhoto(url);
  return {
    backgroundImage: `url("${p.src.replace(/"/g, "%22")}")`,
    backgroundSize: "cover",
    backgroundPosition: `${p.x}% ${p.y}%`,
    ...(p.z > 1 ? { transform: `scale(${p.z})`, transformOrigin: `${p.x}% ${p.y}%` } : {}),
  };
}

/** Style cho thẻ <img> có object-fit: cover. */
export function photoImg(url: string): CSSProperties {
  const p = parsePhoto(url);
  return { objectFit: "cover", objectPosition: `${p.x}% ${p.y}%`, ...(p.z > 1 ? { transform: `scale(${p.z})`, transformOrigin: `${p.x}% ${p.y}%` } : {}) };
}

export const photoSrc = (url: string) => parsePhoto(url).src;
