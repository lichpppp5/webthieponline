"use client";
import { useEffect, useState } from "react";
import type { SiteSettings } from "./types";
import { DEFAULT_SETTINGS } from "./plans";
import { getApi } from "./data";

let cache: SiteSettings | null = null;
let pending: Promise<SiteSettings> | null = null;
const subs = new Set<(s: SiteSettings) => void>();

export function loadSettings(force = false): Promise<SiteSettings> {
  if (cache && !force) return Promise.resolve(cache);
  if (!pending || force) {
    pending = getApi().getSettings().then((s) => { cache = s; subs.forEach((f) => f(s)); return s; })
      .catch(() => DEFAULT_SETTINGS)
      .finally(() => { pending = null; });
  }
  return pending;
}
/** Gọi sau khi quản trị lưu cấu hình để mọi nơi cập nhật. */
export function setSettingsCache(s: SiteSettings) { cache = s; subs.forEach((f) => f(s)); }

/** Cấu hình chung (gói, giá, tài khoản nhận tiền, mẫu ẩn). Trả về mặc định trong lúc đang tải. */
export function useSettings(): SiteSettings {
  const [s, setS] = useState<SiteSettings>(cache || DEFAULT_SETTINGS);
  useEffect(() => {
    subs.add(setS);
    loadSettings().then(setS);
    return () => { subs.delete(setS); };
  }, []);
  return s;
}
