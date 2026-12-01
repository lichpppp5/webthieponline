"use client";
import { TEMPLATES, isTemplateHidden } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";

/** Số mẫu đang hiện trong thư viện (không tính mẫu quản trị viên đã ẩn). */
export function TplCount({ cat }: { cat?: string }) {
  const { templates } = useSettings();
  return <>{TEMPLATES.filter((t) => (!cat || t.cat === cat) && !isTemplateHidden(t, templates[t.id])).length}</>;
}
