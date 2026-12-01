"use client";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/site/Toast";
import type { SiteSettings } from "@/lib/types";
import { getApi } from "@/lib/data";
import { setSettingsCache } from "@/lib/useSettings";

/** Tải dữ liệu quản trị, kèm hàm tải lại và báo lỗi. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const toast = useToast();
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState("");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(() => fn().then((d) => { setData(d); setErr(""); }).catch((e: Error) => { setErr(e.message); toast(e.message); }), deps);
  useEffect(() => { reload(); }, [reload]);
  return { data, err, reload };
}

export const DAY = 864e5;
export function since(days: number | null) { return days == null ? 0 : Date.now() - days * DAY; }


/** Sửa cấu hình chung: bản nháp cục bộ + nút lưu. */
export function useSettingsEditor() {
  const toast = useToast();
  const [s, setS] = useState<SiteSettings | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => { getApi().getSettings().then(setS).catch((e: Error) => toast(e.message)); }, [toast]);
  const update = (f: (s: SiteSettings) => SiteSettings) => { setS((x) => (x ? f(x) : x)); setDirty(true); };
  const save = async () => {
    if (!s) return;
    setSaving(true);
    try { await getApi().saveSettings(s); setSettingsCache(s); setDirty(false); toast("Đã lưu"); }
    catch (e) { toast((e as Error).message); }
    setSaving(false);
  };
  return { s, update, save, dirty, saving };
}
