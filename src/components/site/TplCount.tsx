"use client";
import { TEMPLATES } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";

/** Số mẫu đang hiện trong thư viện (không tính mẫu quản trị viên đã ẩn). */
export function TplCount({ cat }: { cat?: string }) {
  const { templates } = useSettings();
  return <>{TEMPLATES.filter((t) => (!cat || t.cat === cat) && !templates[t.id]?.hidden).length}</>;
}
