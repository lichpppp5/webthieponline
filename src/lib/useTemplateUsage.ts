"use client";
import { useEffect, useState } from "react";
import { getApi } from "./data";
import type { TemplateOverride } from "./types";

/** Mẫu được tính là "Phổ biến" khi có ít nhất MIN_PUBLISHED thiệp đã phát hành và nằm trong TOP_N mẫu dùng nhiều nhất. */
export const MIN_PUBLISHED = 3;
export const TOP_N = 8;

let cache: Record<string, number> | null = null;
let pending: Promise<Record<string, number>> | null = null;

export function useTemplateUsage() {
  const [u, setU] = useState<Record<string, number>>(cache || {});
  useEffect(() => {
    if (cache) return;
    pending ||= getApi().templateUsage().catch(() => ({}));
    pending.then((d) => { cache = d; setU(d); });
  }, []);
  return u;
}

export function autoPopular(usage: Record<string, number>) {
  return new Set(Object.entries(usage).filter(([, n]) => n >= MIN_PUBLISHED).sort((a, b) => b[1] - a[1]).slice(0, TOP_N).map(([id]) => id));
}

/** Nhãn "Phổ biến": quản trị viên bật/tắt thủ công, còn lại theo số thiệp thật. */
export function isPopular(id: string, ov: TemplateOverride | undefined, auto: Set<string>) {
  if (ov?.popular === true) return true;
  if (ov?.popular === false) return false;
  return auto.has(id);
}
